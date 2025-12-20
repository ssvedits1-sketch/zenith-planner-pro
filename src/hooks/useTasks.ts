import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useStreaks } from "@/hooks/useStreaks";
import { useGamification } from "@/contexts/GamificationContext";

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  due_date: string;
  priority: "low" | "medium" | "high";
  progress: number;
  completed: boolean;
  category: string;
  tags: string[];
  recurrence_type: "daily" | "weekly" | "monthly" | null;
  reminder_datetime: string | null;
  created_at: string;
  updated_at: string;
}

export const useTasks = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { recordTaskCompletion } = useStreaks();
  const { addXp, unlockBadge } = useGamification();

  const TASKS_STORAGE_KEY = 'zenith-tasks-cache';

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .order("due_date", { ascending: true });

      if (error) throw error;

      const remoteTasks = data as Task[];

      // PERSISTENCE LOGIC:
      const cached = localStorage.getItem(TASKS_STORAGE_KEY);
      const localTasks = cached ? JSON.parse(cached) as Task[] : [];

      if (remoteTasks.length > 0) {
        localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(remoteTasks));
        return remoteTasks;
      } else if (localTasks.length > 0) {
        // MIGRATION: Push local tasks to new identity if DB is empty
        console.log("Migrating local tasks to new user identity...", user.id);
        const migratedTasks = localTasks.map(({ id, created_at, updated_at, ...t }) => ({
          ...t,
          user_id: user.id,
        }));

        const { data: syncedData, error: syncError } = await supabase
          .from("tasks")
          .insert(migratedTasks)
          .select();

        if (syncError) {
          console.error("Task migration error:", syncError);
          return [];
        }

        if (syncedData) {
          localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(syncedData));
          return syncedData as Task[];
        }
      }

      return remoteTasks;
    },
    staleTime: 0,
  });

  const createTask = useMutation({
    mutationFn: async (newTask: Omit<Task, "id" | "user_id" | "created_at" | "updated_at">) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("tasks")
        .insert([{ ...newTask, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });

      // Schedule notification if reminder is set
      if (data.reminder_datetime && Notification.permission === "granted") {
        const reminderTime = new Date(data.reminder_datetime);
        const now = new Date();
        const delay = reminderTime.getTime() - now.getTime();

        if (delay > 0) {
          setTimeout(() => {
            new Notification(`Task Reminder: ${data.title}`, {
              body: data.description || `Due: ${new Date(data.due_date).toLocaleString()}`,
              icon: "/icon-192.png",
              badge: "/icon-192.png",
              tag: `task-${data.id}`,
              requireInteraction: true,
            });
          }, delay);
        }
      }

      toast({
        title: "Success",
        description: "Task created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateTask = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Task> & { id: string }) => {
      // Get current task to check completion status change
      const { data: currentTask } = await supabase
        .from("tasks")
        .select("completed")
        .eq("id", id)
        .single();

      const { data, error } = await supabase
        .from("tasks")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;

      // Return both current and previous state to check if task was just completed
      return { data, wasCompleted: currentTask?.completed, isNowCompleted: updates.completed };
    },
    onSuccess: ({ wasCompleted, isNowCompleted }) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });

      // Record streak if task was just completed (not already completed)
      if (!wasCompleted && isNowCompleted) {
        recordTaskCompletion();
        addXp(50); // Award XP

        // Check for badges
        unlockBadge('first_step'); // First task ever (if likely) - ideally check count but this works for simple "unlock once" logic

        const completedCount = tasks.filter(t => t.completed).length + 1;
        if (completedCount >= 100) {
          unlockBadge('master_planner');
        }

        // Time based badges
        const hour = new Date().getHours();
        if (hour < 9) unlockBadge('early_bird');
        if (hour >= 22) unlockBadge('night_owl');
      }

      toast({
        title: "Success",
        description: "Task updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteTask = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tasks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast({
        title: "Success",
        description: "Task deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    tasks,
    isLoading,
    createTask: createTask.mutate,
    updateTask: updateTask.mutate,
    deleteTask: deleteTask.mutate,
  };
};
