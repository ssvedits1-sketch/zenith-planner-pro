import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Medal, Crown, Flame, User, Eye, EyeOff, Target } from "lucide-react";
import { useStreaks, STREAK_BADGES } from "@/hooks/useStreaks";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface LeaderboardEntry {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  total_tasks_completed: number;
  display_name: string | null;
}

const getRankIcon = (rank: number) => {
  switch (rank) {
    case 1:
      return <Crown className="h-5 w-5 text-yellow-500" />;
    case 2:
      return <Medal className="h-5 w-5 text-gray-400" />;
    case 3:
      return <Medal className="h-5 w-5 text-amber-600" />;
    default:
      return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-muted-foreground">{rank}</span>;
  }
};

const getRankStyle = (rank: number) => {
  switch (rank) {
    case 1:
      return "bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border-yellow-500/50";
    case 2:
      return "bg-gradient-to-r from-gray-400/20 to-slate-400/20 border-gray-400/50";
    case 3:
      return "bg-gradient-to-r from-amber-600/20 to-orange-600/20 border-amber-600/50";
    default:
      return "bg-card border-border";
  }
};

export const Leaderboard = () => {
  const { streak, isLoading: streakLoading } = useStreaks();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch public leaderboard
  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery({
    queryKey: ["public-leaderboard"],
    queryFn: async () => {
      // Get public streaks with profile names
      const { data: streaks, error } = await supabase
        .from("user_streaks")
        .select("id, user_id, current_streak, longest_streak, total_tasks_completed")
        .eq("is_public", true)
        .order("current_streak", { ascending: false })
        .limit(10);

      if (error) throw error;

      // Get display names for users
      const userIds = streaks.map((s) => s.user_id);
      const { data: profiles } = await supabase
        .from("user_profiles")
        .select("user_id, display_name")
        .in("user_id", userIds);

      const profileMap = new Map(profiles?.map((p) => [p.user_id, p.display_name]) || []);

      return streaks.map((s) => ({
        ...s,
        display_name: profileMap.get(s.user_id) || "Anonymous User",
      })) as LeaderboardEntry[];
    },
  });

  // Toggle visibility mutation
  const toggleVisibility = useMutation({
    mutationFn: async (isPublic: boolean) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("user_streaks")
        .update({ is_public: isPublic })
        .eq("user_id", user.id);

      if (error) throw error;
      return isPublic;
    },
    onSuccess: (isPublic) => {
      queryClient.invalidateQueries({ queryKey: ["user-streak"] });
      queryClient.invalidateQueries({ queryKey: ["public-leaderboard"] });
      toast({
        title: isPublic ? "You're now on the leaderboard!" : "Removed from leaderboard",
        description: isPublic 
          ? "Others can now see your streak progress" 
          : "Your streak is now private",
      });
    },
  });

  // Get current user's visibility status
  const { data: isPublic } = useQuery({
    queryKey: ["user-streak-visibility"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const { data } = await supabase
        .from("user_streaks")
        .select("is_public")
        .eq("user_id", user.id)
        .maybeSingle();

      return data?.is_public ?? false;
    },
  });

  // Find current user's rank
  const userRank = leaderboard?.findIndex((e) => e.id === streak?.id);
  const isOnLeaderboard = userRank !== undefined && userRank !== -1;

  const earnedBadges = streak
    ? STREAK_BADGES.filter(
        (badge) =>
          badge.requiredStreak <= streak.longest_streak ||
          (badge.requiredStreak === 0 && streak.total_tasks_completed > 0)
      )
    : [];

  const isLoading = streakLoading || leaderboardLoading;

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          {t("leaderboard") || "Leaderboard"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="global" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="global" className="flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              {t("globalLeaderboard") || "Global"}
            </TabsTrigger>
            <TabsTrigger value="personal" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              {t("personalBests") || "Personal Bests"}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="global" className="space-y-4">
            {/* Visibility Toggle */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
              <div className="flex items-center gap-3">
                {isPublic ? (
                  <Eye className="h-5 w-5 text-primary" />
                ) : (
                  <EyeOff className="h-5 w-5 text-muted-foreground" />
                )}
                <div>
                  <Label htmlFor="visibility" className="font-medium">
                    {t("showOnLeaderboard") || "Show on Leaderboard"}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {isPublic 
                      ? t("othersCanSee") || "Others can see your streak" 
                      : t("streakIsPrivate") || "Your streak is private"}
                  </p>
                </div>
              </div>
              <Switch
                id="visibility"
                checked={isPublic}
                onCheckedChange={(checked) => toggleVisibility.mutate(checked)}
                disabled={toggleVisibility.isPending}
              />
            </div>

            {/* Leaderboard List */}
            {isLoading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : leaderboard && leaderboard.length > 0 ? (
              <div className="space-y-2">
                {leaderboard.map((entry, index) => {
                  const rank = index + 1;
                  const isCurrentUser = entry.id === streak?.id;

                  return (
                    <div
                      key={entry.id}
                      className={cn(
                        "flex items-center gap-4 p-3 rounded-lg border transition-all",
                        getRankStyle(rank),
                        isCurrentUser && "ring-2 ring-primary"
                      )}
                    >
                      <div className="flex items-center justify-center w-8">
                        {getRankIcon(rank)}
                      </div>
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <User className="h-4 w-4 text-muted-foreground shrink-0" />
                        <span className="font-medium truncate">
                          {entry.display_name}
                          {isCurrentUser && (
                            <Badge variant="secondary" className="ml-2 text-xs">
                              You
                            </Badge>
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Flame className="h-4 w-4 text-orange-500" />
                        <span className="font-bold text-lg">{entry.current_streak}</span>
                        <span className="text-xs text-muted-foreground">days</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Trophy className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">{t("noPublicStreaks") || "No public streaks yet"}</p>
                <p className="text-sm mt-1">
                  {t("beTheFirst") || "Be the first to share your streak!"}
                </p>
              </div>
            )}

            {/* Your Position (if not in top 10) */}
            {streak && !isOnLeaderboard && isPublic && (
              <div className="mt-4 pt-4 border-t border-dashed">
                <p className="text-sm text-muted-foreground mb-2">
                  {t("yourPosition") || "Your Position"}
                </p>
                <div className="flex items-center gap-4 p-3 rounded-lg bg-primary/10 border border-primary/30">
                  <User className="h-5 w-5 text-primary" />
                  <span className="font-medium flex-1">You</span>
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <span className="font-bold">{streak.current_streak}</span>
                    <span className="text-xs text-muted-foreground">days</span>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="personal" className="space-y-4">
            {/* Personal Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/30">
                <Flame className="h-6 w-6 mx-auto mb-2 text-orange-500" />
                <p className="text-2xl font-bold">{streak?.current_streak || 0}</p>
                <p className="text-xs text-muted-foreground">
                  {t("currentStreak") || "Current"}
                </p>
              </div>
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                <Trophy className="h-6 w-6 mx-auto mb-2 text-purple-500" />
                <p className="text-2xl font-bold">{streak?.longest_streak || 0}</p>
                <p className="text-xs text-muted-foreground">
                  {t("longestStreak") || "Best"}
                </p>
              </div>
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30">
                <Target className="h-6 w-6 mx-auto mb-2 text-green-500" />
                <p className="text-2xl font-bold">{streak?.total_tasks_completed || 0}</p>
                <p className="text-xs text-muted-foreground">
                  {t("tasksCompleted") || "Tasks"}
                </p>
              </div>
            </div>

            {/* Earned Badges */}
            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <Medal className="h-4 w-4" />
                {t("earnedBadges") || "Earned Badges"}
              </h4>
              <div className="flex flex-wrap gap-2">
                {earnedBadges.map((badge) => (
                  <Badge
                    key={badge.id}
                    variant="secondary"
                    className={cn(
                      "py-2 px-3 text-sm bg-gradient-to-r",
                      badge.color,
                      "text-white border-0"
                    )}
                  >
                    <span className="mr-1">{badge.icon}</span>
                    {badge.name}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Next Badge Progress */}
            {streak && (
              <div className="p-4 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">
                    {t("nextBadge") || "Next Badge"}
                  </span>
                  {(() => {
                    const nextBadge = STREAK_BADGES.find(
                      (b) => b.requiredStreak > streak.current_streak
                    );
                    if (!nextBadge) return <span className="text-sm">🎉 All earned!</span>;
                    return (
                      <span className="text-sm">
                        {nextBadge.icon} {nextBadge.name}
                      </span>
                    );
                  })()}
                </div>
                {(() => {
                  const nextBadge = STREAK_BADGES.find(
                    (b) => b.requiredStreak > streak.current_streak
                  );
                  if (!nextBadge) return null;
                  const progress = (streak.current_streak / nextBadge.requiredStreak) * 100;
                  return (
                    <>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-primary to-accent h-2 rounded-full transition-all"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {streak.current_streak}/{nextBadge.requiredStreak} days
                      </p>
                    </>
                  );
                })()}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
