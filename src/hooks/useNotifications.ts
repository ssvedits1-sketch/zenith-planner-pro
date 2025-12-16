import { useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

export const useNotifications = () => {
  const { toast } = useToast();

  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) {
      toast({
        title: "Not Supported",
        description: "Push notifications are not supported in this browser.",
        variant: "destructive",
      });
      return false;
    }

    if (Notification.permission === "granted") {
      return true;
    }

    if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        toast({
          title: "Notifications Enabled",
          description: "You'll receive reminders for tasks and events.",
        });
        return true;
      }
    }

    toast({
      title: "Notifications Blocked",
      description: "Please enable notifications in browser settings.",
      variant: "destructive",
    });
    return false;
  }, [toast]);

  const scheduleNotification = useCallback((title: string, body: string, scheduledTime: Date) => {
    const now = new Date();
    const delay = scheduledTime.getTime() - now.getTime();

    if (delay <= 0) return null;

    const timeoutId = setTimeout(() => {
      if (Notification.permission === "granted") {
        new Notification(title, {
          body,
          icon: "/icon-192.png",
          badge: "/icon-192.png",
          tag: `${title}-${scheduledTime.getTime()}`,
          requireInteraction: true,
        });
      }
    }, delay);

    return timeoutId;
  }, []);

  const sendImmediateNotification = useCallback((title: string, body: string) => {
    if (Notification.permission === "granted") {
      new Notification(title, {
        body,
        icon: "/icon-192.png",
        badge: "/icon-192.png",
      });
    }
  }, []);

  const scheduleTaskReminder = useCallback((taskTitle: string, dueDate: Date, minutesBefore: number = 30) => {
    const reminderTime = new Date(dueDate.getTime() - minutesBefore * 60 * 1000);
    return scheduleNotification(
      `Task Reminder: ${taskTitle}`,
      `Due in ${minutesBefore} minutes`,
      reminderTime
    );
  }, [scheduleNotification]);

  const scheduleEventReminder = useCallback((eventTitle: string, startTime: Date, minutesBefore: number = 15) => {
    const reminderTime = new Date(startTime.getTime() - minutesBefore * 60 * 1000);
    return scheduleNotification(
      `Upcoming Event: ${eventTitle}`,
      `Starting in ${minutesBefore} minutes`,
      reminderTime
    );
  }, [scheduleNotification]);

  useEffect(() => {
    // Check and request permission on mount if notifications are enabled in preferences
    const prefs = localStorage.getItem('zenith-preferences');
    if (prefs) {
      const { notifications } = JSON.parse(prefs);
      if (notifications) {
        requestPermission();
      }
    }
  }, [requestPermission]);

  return {
    requestPermission,
    scheduleNotification,
    sendImmediateNotification,
    scheduleTaskReminder,
    scheduleEventReminder,
  };
};
