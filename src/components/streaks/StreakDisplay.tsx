import { Flame, Trophy, Target, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useStreaks, STREAK_BADGES } from "@/hooks/useStreaks";
import { cn } from "@/lib/utils";

export const StreakDisplay = () => {
  const { streak, isLoading, getEarnedBadges, getNextBadge, getStreakStatus } = useStreaks();

  if (isLoading) {
    return (
      <Card className="animate-pulse">
        <CardContent className="h-32" />
      </Card>
    );
  }

  const earnedBadges = getEarnedBadges();
  const nextBadge = getNextBadge();
  const status = getStreakStatus();
  const currentStreak = streak?.current_streak || 0;
  const progressToNext = nextBadge 
    ? Math.min((currentStreak / nextBadge.requiredStreak) * 100, 100) 
    : 100;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Flame className={cn(
            "h-5 w-5",
            status === "active" && "text-orange-500 animate-pulse",
            status === "at-risk" && "text-yellow-500",
            status === "broken" && "text-muted-foreground"
          )} />
          Productivity Streak
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Streak Display */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              "text-4xl font-bold",
              status === "active" && "text-orange-500",
              status === "at-risk" && "text-yellow-500",
              status === "broken" && "text-muted-foreground"
            )}>
              {currentStreak}
            </div>
            <div className="text-sm text-muted-foreground">
              <div>day streak</div>
              <div className="text-xs">
                {status === "active" && "🔥 Keep it up!"}
                {status === "at-risk" && "⚠️ Complete a task today!"}
                {status === "broken" && "Start a new streak!"}
                {status === "none" && "Complete your first task!"}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Trophy className="h-4 w-4" />
              Best: {streak?.longest_streak || 0}
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Target className="h-4 w-4" />
              Total: {streak?.total_tasks_completed || 0}
            </div>
          </div>
        </div>

        {/* Progress to Next Badge */}
        {nextBadge && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Next: {nextBadge.icon} {nextBadge.name}</span>
              <span className="text-muted-foreground">{currentStreak}/{nextBadge.requiredStreak} days</span>
            </div>
            <Progress value={progressToNext} className="h-2" />
          </div>
        )}

        {/* Earned Badges */}
        <div className="space-y-2">
          <div className="text-sm font-medium flex items-center gap-1">
            <Zap className="h-4 w-4" />
            Badges Earned ({earnedBadges.length}/{STREAK_BADGES.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {earnedBadges.map((badge) => (
              <Badge
                key={badge.id}
                variant="secondary"
                className={cn(
                  "bg-gradient-to-r text-white",
                  badge.color
                )}
              >
                {badge.icon} {badge.name}
              </Badge>
            ))}
            {STREAK_BADGES.filter(b => !earnedBadges.includes(b)).map((badge) => (
              <Badge
                key={badge.id}
                variant="outline"
                className="opacity-40"
              >
                {badge.icon} {badge.name}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
