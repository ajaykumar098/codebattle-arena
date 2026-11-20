import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-dvh bg-canvas lg:grid-cols-2">
      <section className="hidden flex-col justify-between border-r border-line bg-surface px-12 py-12 lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-accent font-mono text-xs font-bold text-on-accent">
            CB
          </span>
          <span className="font-display text-sm font-semibold tracking-tight">
            CodeBattle<span className="text-accent">Arena</span>
          </span>
        </div>
        <div className="max-w-md">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-fg">Compete. Solve. Rank up.</h1>
          <p className="mt-4 text-base leading-7 text-muted">
            A focused coding arena for timed problems and live 1v1 battles. Built for interviews, practice, and
            friendly competition.
          </p>
          <div className="mt-8 rounded-md border border-line bg-canvas p-4 font-mono text-[13px] leading-6">
            <p className="text-muted">$ python arena.py --daily</p>
            <p className="text-muted">running 12 test cases...</p>
            <p>
              <span className="text-success">Accepted</span>
              <span className="text-muted"> — 12/12 tests · 3.2s · </span>
              <span className="text-accent-soft">+120 XP</span>
            </p>
          </div>
        </div>
        <p className="font-mono text-xs uppercase tracking-wider text-muted">Python practice · live rooms · ranked progress</p>
      </section>

      <section className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <p className="font-display text-sm font-semibold tracking-tight text-fg">
              CodeBattle<span className="text-accent">Arena</span>
            </p>
          </div>
          <div className="rounded-lg border border-line bg-surface p-6 transition-colors duration-150 sm:p-8">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-fg">Welcome back</h2>
            <p className="mt-2 text-sm text-muted">Sign in to continue to your dashboard.</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <Input
              name="email"
              type="email"
              label="Email"
              value={form.email}
              onChange={handleChange}
              required
            />
            <Input
              name="password"
              type="password"
              label="Password"
              value={form.password}
              onChange={handleChange}
              required
            />

            {error && (
              <p className="text-sm text-danger" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" loading={loading} className="w-full">
              {loading ? "Signing in..." : "Sign in"}
            </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted">
              Don&apos;t have an account?{" "}
              <Link to="/register" className="font-medium text-accent-soft transition-colors hover:text-accent">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
