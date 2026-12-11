import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import PageShell from "../components/layout/PageShell";
import PageHeader from "../components/layout/PageHeader";

type User = {
  id: string;
  username: string;
  email: string;
  xp: number;
  coins: number;
  rank: string;
};

type DashboardStats = {
  xp: number;
  coins: number;
  rank: string;
  totalSolved: number;
  solvedByDifficulty: { Easy: number; Medium: number; Hard: number };
  recentSubmissions: unknown[];
};

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/api/dashboard/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to load dashboard");
        const data = await res.json();
        setStats(data);

        const userJson = localStorage.getItem("user");
        if (userJson) {
          const user = JSON.parse(userJson);
          user.xp = data.xp;
          user.coins = data.coins;
          user.rank = data.rank;
          localStorage.setItem("user", JSON.stringify(user));
        }
      } catch {
        setError("Failed to load dashboard stats");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [API_BASE]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return (
      <PageShell>
        <p className="text-muted">Loading dashboard...</p>
      </PageShell>
    );
  }

  if (error || !stats) {
    return (
      <PageShell>
        <div className="rounded-lg border border-danger/30 bg-danger/10 p-6 text-danger">
          {error || "Failed to load dashboard"}
        </div>
      </PageShell>
    );
  }

  const userJson = localStorage.getItem("user");
  const user: User | null = userJson ? JSON.parse(userJson) : null;

  const tiles = [
    { label: "XP", value: stats.xp, tone: "text-fg" },
    { label: "Coins", value: stats.coins, tone: "text-fg" },
    { label: "Rank", value: stats.rank, tone: "text-success" },
    { label: "Solved", value: stats.totalSolved, tone: "text-fg" },
    { label: "Easy", value: stats.solvedByDifficulty.Easy, tone: "text-success" },
    { label: "Medium", value: stats.solvedByDifficulty.Medium, tone: "text-warning" },
    { label: "Hard", value: stats.solvedByDifficulty.Hard, tone: "text-danger" },
  ];

  return (
    <PageShell>
      <PageHeader
        eyebrow="Profile"
        title={`Welcome, ${user?.username || "User"}`}
        description={user?.email}
        actions={
          <Button variant="secondary" onClick={handleLogout}>
            Logout
          </Button>
        }
      />

      <div className="stagger grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <Card key={tile.label} className="p-5 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_8px_24px_rgb(0_0_0/0.3)]">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">{tile.label}</p>
            <p className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${tile.tone}`}>{tile.value}</p>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}

export default Dashboard;
