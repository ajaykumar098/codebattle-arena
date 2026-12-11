import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setSuccess("Account created successfully. Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);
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
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent font-mono text-xs font-bold text-on-accent">
            CB
          </span>
          <span className="font-display text-sm font-semibold tracking-tight">
            CodeBattle<span className="text-accent">Arena</span>
          </span>
        </div>
        <div className="max-w-md">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-fg">Create your arena profile.</h1>
          <p className="mt-4 text-base leading-7 text-muted">
            Track XP, climb ranks, and challenge friends in live coding matches.
          </p>
          <div className="mt-8 rounded-lg border border-line bg-canvas p-4 font-mono text-[13px] leading-6">
            <p className="text-muted">$ arena join --code K7Q2</p>
            <p className="text-muted">waiting for opponent...</p>
            <p>
              <span className="text-accent-soft">Live match found</span>
              <span className="text-muted"> — vs. byte_runner · 10:00 on the clock</span>
            </p>
          </div>
        </div>
        <p className="font-mono text-xs uppercase tracking-wider text-muted">Free to start · no credit card</p>
      </section>

      <section className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="animate-pop-in rounded-xl border border-line bg-surface p-6 shadow-[0_20px_50px_rgb(0_0_0/0.35)] sm:p-8">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-fg">Create account</h2>
            <p className="mt-2 text-sm text-muted">Enter your details to get started.</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <Input name="fullName" label="Full name" value={form.fullName} onChange={handleChange} required />
            <Input name="username" label="Username" value={form.username} onChange={handleChange} required />
            <Input name="email" type="email" label="Email" value={form.email} onChange={handleChange} required />
            <Input
              name="password"
              type="password"
              label="Password"
              value={form.password}
              onChange={handleChange}
              hint="At least 6 characters with uppercase, lowercase, number, and special character"
              required
            />
            <Input
              name="confirmPassword"
              type="password"
              label="Confirm password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />

            {error && (
              <p className="text-sm text-danger" role="alert">
                {error}
              </p>
            )}
            {success && (
              <p className="text-sm text-success" role="status">
                {success}
              </p>
            )}

            <Button type="submit" loading={loading} className="w-full">
              {loading ? "Creating account..." : "Create account"}
            </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted">
              Already have an account?{" "}
              <Link to="/login" className="font-medium text-accent-soft transition-colors hover:text-accent">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Register;
