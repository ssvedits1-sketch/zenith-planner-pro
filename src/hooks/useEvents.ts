import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Event {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  color: string;
  is_recurring: boolean;
  recurrence_type: string | null;
  created_at: string;
  updated_at: string;
}

export const useEvents = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const EVENTS_STORAGE_KEY = 'zenith-events-cache';

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from("events")
        .select("*")
        .order("start_time", { ascending: true });

      if (error) throw error;

      const remoteEvents = data as Event[];

      // PERSISTENCE LOGIC:
      const cached = localStorage.getItem(EVENTS_STORAGE_KEY);
      const localEvents = cached ? JSON.parse(cached) as Event[] : [];

      if (remoteEvents.length > 0) {
        localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(remoteEvents));
        return remoteEvents;
      } else if (localEvents.length > 0) {
        console.log("Migrating local events to new user identity...", user.id);
        const migratedEvents = localEvents.map(({ id, created_at, updated_at, ...e }) => ({
          ...e,
          user_id: user.id
        }));

        const { data: syncedData, error: syncError } = await supabase
          .from("events")
          .insert(migratedEvents)
          .select();

        if (syncError) {
          console.error("Event migration error:", syncError);
          return [];
        }

        if (syncedData) {
          localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(syncedData));
          return syncedData as Event[];
        }
      }

      return remoteEvents;
    },
    staleTime: 0,
  });

  const createEvent = useMutation({
    mutationFn: async (newEvent: Omit<Event, "id" | "user_id" | "created_at" | "updated_at">) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("events")
        .insert([{ ...newEvent, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast({
        title: "Success",
        description: "Event created successfully",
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

  const updateEvent = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Event> & { id: string }) => {
      const { data, error } = await supabase
        .from("events")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast({
        title: "Success",
        description: "Event updated successfully",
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

  const deleteEvent = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("events").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast({
        title: "Success",
        description: "Event deleted successfully",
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
    events,
    isLoading,
    createEvent: createEvent.mutate,
    updateEvent: updateEvent.mutate,
    deleteEvent: deleteEvent.mutate,
  };
};
