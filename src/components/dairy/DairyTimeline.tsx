import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format, getHours, isToday, startOfDay, endOfDay, setHours, setMinutes } from "date-fns";
import { Plus, GripVertical, Check } from "lucide-react";
import { useEvents, Event } from "@/hooks/useEvents";
import { useTasks, Task } from "@/hooks/useTasks";
import { useMemo, useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";

interface DairyTimelineProps {
  selectedDate: Date;
  onAddItem: (type: "event" | "task", date: Date) => void;
  onEditItem: (item: Event | Task) => void;
}

export const DairyTimeline = ({ selectedDate, onAddItem, onEditItem }: DairyTimelineProps) => {
  const { events, updateEvent } = useEvents();
  const { tasks, updateTask } = useTasks();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [draggedItem, setDraggedItem] = useState<{ type: 'event' | 'task', id: string } | null>(null);
  const [dropHour, setDropHour] = useState<number | null>(null);
  const { toast } = useToast();
  const currentHourRef = useRef<HTMLDivElement>(null);
  const didScrollRef = useRef(false);

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll to current time on first load if it's today
  useEffect(() => {
    if (isToday(selectedDate) && currentHourRef.current && !didScrollRef.current) {
      currentHourRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      didScrollRef.current = true;
    } else {
      // Reset scroll capability if date changes or re-mount logic needed
      didScrollRef.current = false;
    }
  }, [selectedDate]);


  const hours = Array.from({ length: 24 }, (_, i) => i);

  const dayItems = useMemo(() => {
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

  const handleDragStart = (type: 'event' | 'task', id: string) => {
    setDraggedItem({ type, id });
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

  const handleDrop = async (e: React.DragEvent, hour: number) => {
    e.preventDefault();

    if (!draggedItem) return;

    const newDateTime = setMinutes(setHours(selectedDate, hour), 0);

    try {
      if (draggedItem.type === 'event') {
        const event = events.find(e => e.id === draggedItem.id);
        if (event) {
          const currentStart = new Date(event.start_time);
          const currentEnd = new Date(event.end_time);
          const duration = currentEnd.getTime() - currentStart.getTime();

          updateEvent({
            id: event.id,
            start_time: newDateTime.toISOString(),
            end_time: new Date(newDateTime.getTime() + duration).toISOString(),
          });

          toast({
            title: "Event rescheduled",
            description: `Moved to ${format(newDateTime, "h:mm a")}`,
          });
        }
      } else {
        const task = tasks.find(t => t.id === draggedItem.id);
        if (task) {
          updateTask({
            id: task.id,
            due_date: newDateTime.toISOString(),
          });

          toast({
            title: "Task rescheduled",
            description: `Moved to ${format(newDateTime, "h:mm a")}`,
          });
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reschedule item",
        variant: "destructive",
      });
    }

    setDraggedItem(null);
    setDropHour(null);
  };

  const showLiveIndicator = isToday(selectedDate);
  const currentHour = getHours(currentTime);
  const currentMinute = currentTime.getMinutes();
  const timePosition = (currentMinute / 60) * 100; // Position in percentage

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between sticky top-0 bg-background/95 backdrop-blur z-20 py-2 border-b">
        <h3 className="text-lg font-semibold text-foreground">
          {format(selectedDate, "EEEE, MMMM d, yyyy")}
        </h3>
        {showLiveIndicator && (
          <div className="flex items-center gap-2 text-sm text-primary font-medium">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            {format(currentTime, "h:mm a")}
          </div>
        )}
      </div>

      <div className="relative">
        {/* Background Grid Lines to make it look like a notebook */}
        <div className="absolute inset-0 pointer-events-none flex flex-col">
          {hours.map(h => (
            <div key={h} className="flex-1 border-b border-border/30 border-dashed" style={{ height: '80px' }}></div>
          ))}
        </div>

        {hours.map((hour) => {
          const { events: hourEvents, tasks: hourTasks } = getItemsForHour(hour);
          const hasItems = hourEvents.length > 0 || hourTasks.length > 0;
          const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
          const period = hour < 12 ? "AM" : "PM";
          const isCurrentHour = showLiveIndicator && hour === currentHour;

          return (
            <div
              key={hour}
              className="flex gap-4 min-h-[80px] relative group/time-slot"
              ref={isCurrentHour ? currentHourRef : null}
            >
              <div className="w-16 flex flex-col items-end pr-2 pt-[-10px] relative">
                <span className={`text-sm font-medium ${isCurrentHour ? 'text-primary' : 'text-muted-foreground/70'}`}>
                  {displayHour} {period}
                </span>
              </div>

              <div
                className="flex-1 relative pb-2"
                onDragOver={(e) => handleDragOver(e, hour)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, hour)}
              >
                {/* Horizontal line separation */}
                <div className={`absolute inset-0 border-t transition-colors ${dropHour === hour ? 'border-primary border-2 bg-primary/5 rounded-lg' :
                    'border-transparent' // We use the background grid for main lines now
                  }`} />

                {/* Live time indicator line */}
                {isCurrentHour && showLiveIndicator && (
                  <div
                    className="absolute left-0 right-0 z-10 flex items-center pointer-events-none"
                    style={{ top: `${timePosition}%` }}
                  >
                    <div className="w-2.5 h-2.5 rounded-full bg-primary -ml-1.5 ring-2 ring-background shadow-sm" />
                    <div className="flex-1 h-[2px] bg-primary shadow-sm" />
                  </div>
                )}

                {hasItems ? (
                  <div className="space-y-1.5 pt-2 pl-2 relative z-10">
                    {hourEvents.map((event) => (
                      <Card
                        key={event.id}
                        draggable
                        onDragStart={() => handleDragStart('event', event.id)}
                        onDragEnd={handleDragEnd}
                        onClick={() => onEditItem(event)}
                        className={`p-2.5 cursor-pointer hover:shadow-md transition-all border-l-[3px] group/card bg-card/80 hover:bg-card backdrop-blur-sm ${draggedItem?.type === 'event' && draggedItem?.id === event.id ? 'opacity-50' : ''
                          }`}
                        style={{ borderLeftColor: event.color }}
                      >
                        <div className="flex items-start gap-2.5">
                          <GripVertical className="h-4 w-4 text-muted-foreground opacity-0 group-hover/card:opacity-100 transition-opacity flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm text-foreground leading-none mb-1">{event.title}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ backgroundColor: event.color }}></span>
                              {format(new Date(event.start_time), "h:mm a")} - {format(new Date(event.end_time), "h:mm a")}
                            </p>
                          </div>
                        </div>
                      </Card>
                    ))}
                    {hourTasks.map((task) => (
                      <Card
                        key={task.id}
                        draggable
                        onDragStart={() => handleDragStart('task', task.id)}
                        onDragEnd={handleDragEnd}
                        onClick={() => onEditItem(task)}
                        className={`p-2.5 cursor-pointer hover:shadow-md transition-all border-l-[3px] border-accent group/card bg-accent/5 hover:bg-accent/10 ${draggedItem?.type === 'task' && draggedItem?.id === task.id ? 'opacity-50' : ''
                          }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <GripVertical className="h-4 w-4 text-muted-foreground opacity-0 group-hover/card:opacity-100 transition-opacity flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className={`font-semibold text-sm leading-none ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{task.title}</p>
                              {task.completed && <Check className="h-3 w-3 text-success" />}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Due: {format(new Date(task.due_date), "h:mm a")}
                            </p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  // Ghost add button that spans the empty slot for easier clicking
                  <button
                    onClick={() => onAddItem("event", setMinutes(setHours(selectedDate, hour), 0))}
                    className="absolute inset-0 w-full h-full opacity-0 group-hover/time-slot:opacity-100 transition-opacity flex items-center justify-center"
                  >
                    <div className="flex items-center gap-1 text-xs text-muted-foreground bg-secondary/50 px-2 py-1 rounded-full backdrop-blur">
                      <Plus className="h-3 w-3" />
                      Add item
                    </div>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
