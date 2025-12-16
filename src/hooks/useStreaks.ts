import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { differenceInDays, format, isYesterday, isToday } from "date-fns";

export interface UserStreak {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  total_tasks_completed: number;
  last_activity_date: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface StreakBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requiredStreak: number;
  color: string;
}

export const STREAK_BADGES: StreakBadge[] = [
  { id: "starter", name: "Getting Started", description: "Complete your first task", requiredStreak: 0, icon: "🌱", color: "from-green-400 to-green-600" },
  { id: "three-day", name: "3-Day Streak", description: "3 consecutive days", requiredStreak: 3, icon: "🔥", color: "from-orange-400 to-orange-600" },
  { id: "week-warrior", name: "Week Warrior", description: "7 consecutive days", requiredStreak: 7, icon: "⚡", color: "from-yellow-400 to-yellow-600" },
  { id: "two-week", name: "Two Week Titan", description: "14 consecutive days", requiredStreak: 14, icon: "💪", color: "from-blue-400 to-blue-600" },
  { id: "monthly-master", name: "Monthly Master", description: "30 consecutive days", requiredStreak: 30, icon: "🏆", color: "from-purple-400 to-purple-600" },
  { id: "legendary", name: "Legendary", description: "60 consecutive days", requiredStreak: 60, icon: "👑", color: "from-amber-400 to-amber-600" },
  { id: "immortal", name: "Immortal", description: "90 consecutive days", requiredStreak: 90, icon: "🌟", color: "from-pink-400 to-pink-600" },
];

export const useStreaks = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: streak, isLoading } = useQuery({
    queryKey: ["user-streak"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from("user_streaks")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;
      return data as UserStreak | null;
    },
  });

  const initializeStreak = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("user_streaks")
        .insert([{ user_id: user.id }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-streak"] });
    },
  });

  const recordTaskCompletion = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Get or create streak record
      let currentStreak = streak;
      if (!currentStreak) {
        const { data, error } = await supabase
          .from("user_streaks")
          .insert([{ user_id: user.id }])
          .select()
          .single();
        if (error) throw error;
        currentStreak = data;
      }

      const today = format(new Date(), "yyyy-MM-dd");
      const lastActivity = currentStreak.last_activity_date;

      let newCurrentStreak = currentStreak.current_streak;
      
      // Calculate streak
      if (!lastActivity) {
        // First task ever
        newCurrentStreak = 1;
      } else if (lastActivity === today) {
        // Already recorded today, just increment total
        newCurrentStreak = currentStreak.current_streak;
      } else if (isYesterday(new Date(lastActivity))) {
        // Consecutive day
        newCurrentStreak = currentStreak.current_streak + 1;
      } else {
        // Streak broken, start fresh
        newCurrentStreak = 1;
      }

      const newLongestStreak = Math.max(newCurrentStreak, currentStreak.longest_streak);

      const { data, error } = await supabase
        .from("user_streaks")
        .update({
          current_streak: newCurrentStreak,
          longest_streak: newLongestStreak,
          total_tasks_completed: currentStreak.total_tasks_completed + 1,
          last_activity_date: today,
        })
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) throw error;
      return { data, previousStreak: currentStreak.current_streak, newStreak: newCurrentStreak };
    },
    onSuccess: ({ previousStreak, newStreak }) => {
      queryClient.invalidateQueries({ queryKey: ["user-streak"] });
      
      // Check for new badge unlock
      const newBadge = STREAK_BADGES.find(
        badge => badge.requiredStreak === newStreak && previousStreak < newStreak
      );
      
      if (newBadge) {
        toast({
          title: `${newBadge.icon} Achievement Unlocked!`,
          description: `${newBadge.name}: ${newBadge.description}`,
        });
      }
    },
  });

  const getEarnedBadges = () => {
    if (!streak) return [STREAK_BADGES[0]]; // Just starter badge
    return STREAK_BADGES.filter(badge => 
      badge.requiredStreak <= streak.longest_streak || 
      (badge.requiredStreak === 0 && streak.total_tasks_completed > 0)
    );
  };

  const getNextBadge = () => {
    if (!streak) return STREAK_BADGES[1];
    return STREAK_BADGES.find(badge => badge.requiredStreak > streak.current_streak);
  };

  const getStreakStatus = () => {
    if (!streak || !streak.last_activity_date) return "none";
    if (isToday(new Date(streak.last_activity_date))) return "active";
    if (isYesterday(new Date(streak.last_activity_date))) return "at-risk";
    return "broken";
  };

  return {
    streak,
    isLoading,
    initializeStreak: initializeStreak.mutate,
    recordTaskCompletion: recordTaskCompletion.mutate,
    getEarnedBadges,
    getNextBadge,
    getStreakStatus,
  };
};
