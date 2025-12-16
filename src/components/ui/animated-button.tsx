import * as React from "react";
import { Button, ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2, Check } from "lucide-react";

interface AnimatedButtonProps extends ButtonProps {
  loading?: boolean;
  success?: boolean;
  animationType?: "pulse" | "bounce" | "glow";
}

const AnimatedButton = React.forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  ({ className, children, loading, success, animationType = "glow", disabled, ...props }, ref) => {
    const [showSuccess, setShowSuccess] = React.useState(false);

    React.useEffect(() => {
      if (success) {
        setShowSuccess(true);
        const timer = setTimeout(() => setShowSuccess(false), 1500);
        return () => clearTimeout(timer);
      }
    }, [success]);

    const animationClasses = {
      pulse: "hover:animate-pulse",
      bounce: "hover:animate-bounce",
      glow: "hover:shadow-[0_0_20px_hsl(var(--primary)/0.5)] transition-shadow duration-300",
    };

    return (
      <Button
        ref={ref}
        className={cn(
          "relative overflow-hidden transition-all duration-300",
          "before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent",
          "before:translate-x-[-200%] hover:before:translate-x-[200%] before:transition-transform before:duration-700",
          "active:scale-95",
          animationClasses[animationType],
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            <span className="animate-pulse">Loading...</span>
          </>
        ) : showSuccess ? (
          <>
            <Check className="mr-2 h-4 w-4 animate-scale-in" />
            <span>Done!</span>
          </>
        ) : (
          children
        )}
      </Button>
    );
  }
);
AnimatedButton.displayName = "AnimatedButton";

export { AnimatedButton };