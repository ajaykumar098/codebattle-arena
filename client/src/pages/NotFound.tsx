import { Link } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import Button from "../components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex min-h-[calc(100dvh-4rem)] items-center justify-center px-4">
      <div className="max-w-sm text-center">
        <div className="mb-5 flex justify-center">
          <AlertCircle className="h-12 w-12 text-muted" />
        </div>
        <p className="font-mono text-sm text-muted">404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-fg">Page not found</h1>
        <p className="mt-2 text-sm text-muted">This route does not exist in CodeBattle Arena.</p>
        <Link to="/" className="mt-8 inline-block">
          <Button>Back to problems</Button>
        </Link>
      </div>
    </main>
  );
}
