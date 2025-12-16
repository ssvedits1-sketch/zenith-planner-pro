import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format, startOfDay, endOfDay, getHours, setHours, startOfHour } from "date-fns";
import { Plus } from "lucide-react";
import { useEvents, Event } from "@/hooks/useEvents";
import { useTasks, Task } from "@/hooks/useTasks";
import { useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface HourlyTimelineProps {
  selectedDate: Date | undefined;
  onAddItem: (type: "event" | "task", hour: number) => void;
  onEditItem: (item: Event | Task) => void;
}

export const HourlyTimeline = ({ selectedDate, onAddItem, onEditItem }: HourlyTimelineProps) => {
  const { events, updateEvent } = useEvents();
  const { tasks, updateTask } = useTasks();
  const { toast } = useToast();
  const [draggedItem, setDraggedItem] = useState<{ item: Event | Task; type: "event" | "task" } | null>(null);
  const [dropHour, setDropHour] = useState<number | null>(null);

  // Generate 24 hours
  const hours = Array.from({ length: 24 }, (_, i) => i);

  // Filter events and tasks for selected date
  const dayItems = useMemo(() => {
    if (!selectedDate) return { events: [], tasks: [] };

    const dayStart = startOfDay(selectedDate);
    const dayEnd = endOfDay(selectedDate);

    const dayEvents = events.filter(event => {
      const eventDate = new Date(event.start_time);
      return eventDate >= dayStart && eventDate <= dayEnd;
    });

    const dayTasks = tasks.filter(task => {
      const taskDate = new Date(task.due_date);
      return taskDate >= dayStart && taskDate <= dayEnd;
    });

    return { events: dayEvents, tasks: dayTasks };
  }, [selectedDate, events, tasks]);

  const getItemsForHour = (hour: number) => {
    const hourEvents = dayItems.events.filter(event => {
      const eventHour = getHours(new Date(event.start_time));
      return eventHour === hour;
    });

    const hourTasks = dayItems.tasks.filter(task => {
      const taskHour = getHours(new Date(task.due_date));
      return taskHour === hour;
    });

    return { events: hourEvents, tasks: hourTasks };
  };

  const handleDragStart = (item: Event | Task, type: "event" | "task") => {
    setDraggedItem({ item, type });
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDropHour(null);
  };

  const handleDragOver = (e: React.DragEvent, hour: number) => {
    e.preventDefault();
    setDropHour(hour);
  };

  const handleDragLeave = () => {
    setDropHour(null);
  };

  const handleDrop = (e: React.DragEvent, hour: number) => {
    e.preventDefault();
    if (!draggedItem || !selectedDate) return;

    const newDateTime = setHours(startOfHour(selectedDate), hour);

    if (draggedItem.type === "event") {
      const event = draggedItem.item as Event;
      const duration = new Date(event.end_time).getTime() - new Date(event.start_time).getTime();
      updateEvent({
        id: event.id,
        start_time: newDateTime.toISOString(),
        end_time: new Date(newDateTime.getTime() + duration).toISOString(),
      });
      toast({
        title: "Event rescheduled",
        description: `${event.title} moved to ${format(newDateTime, "h:mm a")}`,
      });
    } else {
      const task = draggedItem.item as Task;
      updateTask({
        id: task.id,
        due_date: newDateTime.toISOString(),
      });
      toast({
        title: "Task rescheduled",
        description: `${task.title} moved to ${format(newDateTime, "h:mm a")}`,
      });
    }

    setDraggedItem(null);
    setDropHour(null);
  };

  if (!selectedDate) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Select a date to view the hourly timeline</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">
          {format(selectedDate, "EEEE, MMMM d, yyyy")}
        </h3>
      </div>
      
      <div className="space-y-1">
        {hours.map((hour) => {
          const { events: hourEvents, tasks: hourTasks } = getItemsForHour(hour);
          const hasItems = hourEvents.length > 0 || hourTasks.length > 0;
          const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
          const period = hour < 12 ? "AM" : "PM";

          return (
            <div 
              key={hour} 
              className="flex gap-2 min-h-[60px]"
              onDragOver={(e) => handleDragOver(e, hour)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, hour)}
            >
              <div className="w-20 text-sm text-muted-foreground font-medium pt-1">
                {displayHour}:00 {period}
              </div>
              <div className={`flex-1 relative group ${dropHour === hour ? 'bg-primary/5 rounded-md' : ''}`}>
                <div className="absolute inset-0 border-t border-border" />
                {hasItems ? (
                  <div className="space-y-1 pt-1">
                    {hourEvents.map((event) => (
                      <Card
                        key={event.id}
                        draggable
                        onDragStart={() => handleDragStart(event, "event")}
                        onDragEnd={handleDragEnd}
                        onClick={() => onEditItem(event)}
                        className="p-2 cursor-move hover:shadow-md transition-shadow border-l-4"
                        style={{ borderLeftColor: event.color }}
                      >
                        <p className="font-medium text-sm text-foreground">{event.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(event.start_time), "h:mm a")}
                        </p>
                      </Card>
                    ))}
                    {hourTasks.map((task) => (
                      <Card
                        key={task.id}
                        draggable
                        onDragStart={() => handleDragStart(task, "task")}
                        onDragEnd={handleDragEnd}
                        onClick={() => onEditItem(task)}
                        className="p-2 cursor-move hover:shadow-md transition-shadow border-l-4 border-accent"
                      >
                        <p className="font-medium text-sm text-foreground">{task.title}</p>
                        <p className="text-xs text-muted-foreground">
                          Task - {task.priority} priority
                        </p>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onAddItem("event", hour)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity absolute left-0 top-1"
                  >
                    <Plus className="h-4 w-4" />
                    Add event
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
