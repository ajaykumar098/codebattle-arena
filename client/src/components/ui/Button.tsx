import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "./utils";
import { Loader2 } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-150 ease-out focus-visible:outline-none active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100";

    const variants = {
      primary: "bg-accent font-semibold text-on-accent shadow-[0_4px_14px_rgb(45_212_191/0.25)] hover:-translate-y-px hover:bg-accent-hover hover:shadow-[0_6px_20px_rgb(45_212_191/0.35)]",
      secondary: "border border-line bg-surface text-fg hover:border-line-strong hover:bg-elevated",
      ghost: "text-muted hover:bg-elevated hover:text-fg",
      danger: "bg-danger text-white hover:bg-danger/90",
    };

    const sizes = {
      sm: "h-9 px-3 text-sm",
      md: "h-11 px-4 text-sm",
      lg: "h-12 px-5 text-base",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
