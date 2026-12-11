import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Badge from "../components/ui/Badge";
import PageShell from "../components/layout/PageShell";
import PageHeader from "../components/layout/PageHeader";

interface Problem {
  _id: string;
  title: string;
  slug: string;
  difficulty: "Easy" | "Medium" | "Hard";
  tags: string[];
}

export default function Problems() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"}/api/problems`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch problems");
        return res.json();
      })
      .then((data) => setProblems(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <PageShell width="wide">
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-16 rounded-lg border border-line bg-surface" />
          ))}
        </div>
      </PageShell>
    );
  }

  if (error) {
    return (
      <PageShell width="wide">
        <div className="rounded-lg border border-danger/30 bg-danger/10 p-6 text-danger">{error}</div>
      </PageShell>
    );
  }

  return (
    <PageShell width="wide">
      <PageHeader
        eyebrow="Practice"
        title="Problem set"
        description={`${problems.length} challenges ready to solve.`}
      />

      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="hidden grid-cols-[3.5rem_1fr_auto_auto] gap-4 border-b border-line px-5 py-3 text-xs font-medium uppercase tracking-wide text-muted sm:grid">
          <span>#</span>
          <span>Title</span>
          <span className="text-right">Difficulty</span>
          <span />
        </div>
        <div className="stagger">
        {problems.map((problem, index) => (
          <Link
            key={problem._id}
            to={`/problems/${problem.slug}`}
            className="group grid grid-cols-1 items-center gap-3 border-b border-line px-5 py-4 transition-colors last:border-b-0 hover:bg-elevated/60 sm:grid-cols-[3.5rem_1fr_auto_auto] sm:gap-4"
          >
            <span className="hidden font-mono text-sm text-muted sm:block">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-medium text-fg transition-colors group-hover:text-accent-soft">
                {problem.title}
              </h2>
              {problem.tags.length > 0 && (
                <p className="mt-1 truncate text-xs text-muted">{problem.tags.join(" · ")}</p>
              )}
            </div>
            <Badge
              variant={problem.difficulty.toLowerCase() as "easy" | "medium" | "hard"}
              className="w-fit justify-self-start sm:justify-self-end"
            >
              {problem.difficulty}
            </Badge>
            <ArrowRight className="hidden h-4 w-4 -translate-x-1 text-muted opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:text-accent-soft group-hover:opacity-100 sm:block" />
          </Link>
        ))}
        </div>
      </div>
    </PageShell>
  );
}
