import type { HTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "./utils";

type CardProps = HTMLAttributes<HTMLDivElement>;

const Card = forwardRef<HTMLDivElement, CardProps>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("rounded-lg border border-line bg-surface p-6 transition-colors duration-150", className)}
    {...props}
  />
));

Card.displayName = "Card";

export default Card;
