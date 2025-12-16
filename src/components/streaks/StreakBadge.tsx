import { Flame } from "lucide-react";
import { useStreaks } from "@/hooks/useStreaks";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface StreakBadgeProps {
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export const StreakBadge = ({ size = "md", showLabel = false }: StreakBadgeProps) => {
  const { streak, getStreakStatus } = useStreaks();
  const status = getStreakStatus();
  const currentStreak = streak?.current_streak || 0;

  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  };

  const textSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn(
            "flex items-center gap-1 px-2 py-1 rounded-full",
            status === "active" && "bg-orange-500/10 text-orange-500",
            status === "at-risk" && "bg-yellow-500/10 text-yellow-500",
            (status === "broken" || status === "none") && "bg-muted text-muted-foreground"
          )}>
            <Flame className={cn(
              sizeClasses[size],
              status === "active" && "animate-pulse"
            )} />
            <span className={cn("font-bold", textSizes[size])}>
              {currentStreak}
            </span>
            {showLabel && (
              <span className={cn("font-normal", textSizes[size])}>
                day{currentStreak !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>
            {status === "active" && `🔥 ${currentStreak} day streak! Keep going!`}
            {status === "at-risk" && `⚠️ Complete a task today to maintain your streak!`}
            {status === "broken" && "Start a new streak by completing a task!"}
            {status === "none" && "Complete your first task to start a streak!"}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
