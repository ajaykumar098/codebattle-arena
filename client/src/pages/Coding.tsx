import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import PageShell from "../components/layout/PageShell";
import PageHeader from "../components/layout/PageHeader";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

interface Problem {
  _id: string;
  title: string;
  slug: string;
  difficulty: "Easy" | "Medium" | "Hard";
  tags: string[];
}

export default function Coding() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/problems/random-set`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch problems");
      const problems: Problem[] = await res.json();

      navigate(`/problems/${problems[0].slug}`, {
        state: {
          runProblems: problems,
          runIndex: 0,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell width="narrow">
      <PageHeader
        eyebrow="Daily"
        title="Daily challenge"
        description="Receive three random problems and solve them in order at your own pace."
      />

      <Card>
        <ol className="mb-6 space-y-3 text-sm text-muted">
          <li className="flex gap-3">
            <span className="font-mono text-accent-soft">01</span>
            One easy, one medium, and one hard problem.
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent-soft">02</span>
            Submit each solution before moving on.
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent-soft">03</span>
            XP is awarded when all tests pass.
          </li>
        </ol>

        {error && (
          <div className="mb-6 rounded-md border border-danger/30 bg-danger/10 p-4 text-sm text-danger" role="alert">
            {error}
          </div>
        )}

        <Button onClick={handleStart} disabled={loading} loading={loading} className="w-full">
          {loading ? "Loading problems..." : "Start challenge"}
        </Button>
      </Card>
    </PageShell>
  );
}
