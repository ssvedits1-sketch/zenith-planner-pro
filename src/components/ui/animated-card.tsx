import * as React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AnimatedCardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: "lift" | "glow" | "border" | "scale";
  delay?: number;
}

const AnimatedCard = React.forwardRef<HTMLDivElement, AnimatedCardProps>(
  ({ className, hoverEffect = "lift", delay = 0, children, ...props }, ref) => {
    const effectClasses = {
      lift: "hover:-translate-y-2 hover:shadow-elegant transition-all duration-300",
      glow: "hover:shadow-[0_0_30px_hsl(var(--primary)/0.3)] transition-shadow duration-300",
      border: "hover:border-primary/50 transition-colors duration-300",
      scale: "hover:scale-[1.02] transition-transform duration-300",
    };

    return (
      <Card
        ref={ref}
        className={cn(
          "animate-fade-in",
          effectClasses[hoverEffect],
          className
        )}
        style={{ animationDelay: `${delay}ms` }}
        {...props}
      >
        {children}
      </Card>
    );
  }
);
AnimatedCard.displayName = "AnimatedCard";

export { AnimatedCard };