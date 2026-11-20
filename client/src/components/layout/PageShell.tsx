import type { ReactNode } from "react";
import { cn } from "../ui/utils";

interface PageShellProps {
  children: ReactNode;
  width?: "narrow" | "default" | "wide" | "full";
  className?: string;
}

const widths = {
  narrow: "max-w-lg",
  default: "max-w-5xl",
  wide: "max-w-6xl",
  full: "max-w-none",
};

export default function PageShell({ children, width = "default", className }: PageShellProps) {
  return (
    <main className="min-h-[calc(100dvh-4rem)] bg-canvas">
      <div className={cn("mx-auto px-4 py-8 sm:px-6 lg:px-8 lg:py-10", widths[width], className)}>
        {children}
      </div>
    </main>
  );
}
