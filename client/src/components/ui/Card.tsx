import type { HTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "./utils";

type CardProps = HTMLAttributes<HTMLDivElement>;

const Card = forwardRef<HTMLDivElement, CardProps>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("rounded-lg border border-line bg-surface p-6 shadow-[0_1px_2px_rgb(0_0_0/0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_8px_24px_rgb(0_0_0/0.3)]", className)}
    {...props}
  />
));

Card.displayName = "Card";

export default Card;
