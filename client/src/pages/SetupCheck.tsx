import { useEffect, useState } from "react";
import Card from "../components/ui/Card";
import PageShell from "../components/layout/PageShell";
import PageHeader from "../components/layout/PageHeader";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

type HealthResponse = {
  message: string;
  serverTime: string;
  dbConnected: boolean;
};

function SetupCheck() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/health`);

        if (!response.ok) {
          throw new Error("Backend responded with a non-200 status.");
        }

        const data = (await response.json()) as HealthResponse;
        setHealth(data);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to connect backend.";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchHealth();
  }, []);

  return (
    <PageShell width="narrow">
      <PageHeader
        eyebrow="System"
        title="Setup checkpoint"
        description="Verifies that the API and MongoDB are reachable from this frontend."
      />

      <div className="space-y-4">
        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Backend URL</p>
          <p className="mt-2 break-all font-mono text-sm text-fg">{API_BASE_URL}</p>
        </Card>

        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Health check</p>

          {loading && <p className="mt-3 text-sm text-accent-soft">Checking backend...</p>}
          {!loading && error && <p className="mt-3 text-sm text-danger">Error: {error}</p>}

          {!loading && health && (
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Status</dt>
                <dd className="text-right text-fg">{health.message}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Server time</dt>
                <dd className="text-right text-fg">{new Date(health.serverTime).toLocaleString()}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">MongoDB</dt>
                <dd className={health.dbConnected ? "text-success" : "text-warning"}>
                  {health.dbConnected ? "Connected" : "Not connected"}
                </dd>
              </div>
            </dl>
          )}
        </Card>
      </div>
    </PageShell>
  );
}

export default SetupCheck;
