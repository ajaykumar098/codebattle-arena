import { cn } from "./utils";

interface ConnectionIndicatorProps {
  className?: string;
}

export default function ConnectionIndicator({ className }: ConnectionIndicatorProps) {
  const token = localStorage.getItem("token");
  const isSignedIn = !!token;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className={cn("h-2 w-2 rounded-full", isSignedIn ? "bg-success" : "bg-muted")}
        aria-hidden="true"
      />
      <span className="text-xs font-medium text-muted">
        {isSignedIn ? "Signed in" : "Guest"}
      </span>
    </div>
  );
}
