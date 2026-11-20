import type { HTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "./utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "easy" | "medium" | "hard" | "success" | "error" | "neutral" | "accent";
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(({ className, variant = "accent", ...props }, ref) => {
  const variants = {
    easy: "bg-success/10 text-success",
    medium: "bg-warning/10 text-warning",
    hard: "bg-danger/10 text-danger",
    success: "bg-success/10 text-success",
    error: "bg-danger/10 text-danger",
    neutral: "bg-info/10 text-info",
    accent: "bg-accent/10 text-accent-soft",
  };

  return (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
      {...props}
    />
  );
});

Badge.displayName = "Badge";

export default Badge;
