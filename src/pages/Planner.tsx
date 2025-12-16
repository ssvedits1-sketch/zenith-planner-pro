
import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { HourlyTimeline } from "@/components/planner/HourlyTimeline";
import { EditorDialog } from "@/components/dairy/EditorDialog";
import { StreakBadge } from "@/components/streaks/StreakBadge";
import { startOfDay, endOfDay, setHours, startOfHour, format, isToday, isSameDay } from "date-fns";
import { useEvents, Event } from "@/hooks/useEvents";
import { useTasks, Task } from "@/hooks/useTasks";
import { CheckCircle2, Clock, Target } from "lucide-react";

const Planner = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editorType, setEditorType] = useState<"event" | "task">("event");
  const [editingItem, setEditingItem] = useState<Event | Task | null>(null);
  const [defaultDate, setDefaultDate] = useState<Date>(new Date());

  const { events, createEvent, updateEvent, deleteEvent } = useEvents();
  const { tasks, createTask, updateTask, deleteTask } = useTasks();

  const handleAddItem = (type: "event" | "task", hour: number) => {
    if (!selectedDate) return;
    const dateWithHour = setHours(startOfHour(selectedDate), hour);
    setEditorType(type);
    setEditingItem(null);
    setDefaultDate(dateWithHour);
    setIsEditorOpen(true);
  };

  const handleEditItem = (item: Event | Task) => {
    setEditorType("title" in item && "start_time" in item ? "event" : "task");
    setEditingItem(item);
    setDefaultDate(new Date("start_time" in item ? item.start_time : item.due_date));
    setIsEditorOpen(true);
  };

  const handleSave = (data: any, type: "event" | "task") => {
    if (type === "event") {
      if (editingItem && "start_time" in editingItem) {
        updateEvent({ id: editingItem.id, ...data });
      } else {
        createEvent(data);
      }
    } else {
      if (editingItem && !("start_time" in editingItem)) {
        updateTask({
          id: editingItem.id,
          title: data.title,
          description: data.description || null,
          due_date: data.due_date.toISOString(),
          priority: data.priority,
          category: data.category || "general",
          tags: data.tags || [],
          recurrence_type: data.recurrence_type || null,
          reminder_datetime: data.reminder_datetime ? data.reminder_datetime.toISOString() : null,
        });
      } else {
        createTask({
          title: data.title,
          description: data.description || null,
          due_date: data.due_date.toISOString(),
          priority: data.priority,
          progress: 0,
          completed: false,
          category: data.category || "general",
          tags: data.tags || [],
          recurrence_type: data.recurrence_type || null,
          reminder_datetime: data.reminder_datetime ? data.reminder_datetime.toISOString() : null,
        });
      }
    }
    setIsEditorOpen(false);
    setEditingItem(null);
  };

  const handleDelete = (id: string, type: "event" | "task") => {
    if (type === "event") {
      deleteEvent(id);
    } else {
      deleteTask(id);
    }
    setIsEditorOpen(false);
    setEditingItem(null);
  };

  // Calculate dates with events or tasks
  const datesWithItems = useMemo(() => {
    const uniqueDates = new Set<string>();

    events.forEach(event => {
      const eventDate = new Date(event.start_time);
      uniqueDates.add(startOfDay(eventDate).toISOString());
    });

    tasks.forEach(task => {
      const taskDate = new Date(task.due_date);
      uniqueDates.add(startOfDay(taskDate).toISOString());
    });

    return Array.from(uniqueDates).map(dateStr => new Date(dateStr));
  }, [events, tasks]);

  // Stats for selected day
  const dayStats = useMemo(() => {
    if (!selectedDate) return { events: 0, tasks: 0, completed: 0 };

    const dayStart = startOfDay(selectedDate);
    const dayEnd = endOfDay(selectedDate);

    const dayEvents = events.filter(e => {
      const d = new Date(e.start_time);
      return d >= dayStart && d <= dayEnd;
    }).length;

    const dayTasks = tasks.filter(t => {
      const d = new Date(t.due_date);
      return d >= dayStart && d <= dayEnd;
    });

    return {
      events: dayEvents,
      tasks: dayTasks.length,
      completed: dayTasks.filter(t => t.completed).length
    };
  }, [selectedDate, events, tasks]);

  return (
    <div className="h-[calc(100vh-8rem)] animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-4xl font-black text-foreground tracking-tight">Planner</h1>
          <p className="text-muted-foreground">Plan your schedule efficiently</p>
        </div>
        <StreakBadge size="md" showLabel />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[400px,1fr] gap-6 h-[calc(100%-4rem)]">
        {/* Left Panel - Monthly Calendar */}
        <Card className="flex flex-col bg-white/60 dark:bg-slate-900/60 backdrop-blur-2xl border-white/20 dark:border-white/5 shadow-xl hover:shadow-2xl transition-all duration-300">
          <CardContent className="p-6 flex-1 flex flex-col">
            <div className="mb-4">
              <h2 className="text-xl font-bold text-foreground mb-1 flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <Clock className="h-4 w-4" />
                </div>
                Monthly View
              </h2>
              <p className="text-sm text-muted-foreground">
                Select a date to view details
              </p>
            </div>

            <div className="flex-1 flex items-start justify-center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-2xl border border-white/20 dark:border-white/5 bg-white/50 dark:bg-slate-900/50 p-4"
                modifiers={{
                  hasEvent: datesWithItems,
                }}
                modifiersStyles={{
                  hasEvent: {
                    position: 'relative',
                  }
                }}
                modifiersClassNames={{
                  hasEvent: 'after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:rounded-full after:bg-indigo-500'
                }}
              />
            </div>

            {/* Day Stats */}
            <div className="mt-4 p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 space-y-3">
              <p className="text-sm font-bold flex items-center justify-between">
                {selectedDate ? format(selectedDate, "EEEE, MMM d") : "Select a date"}
                {selectedDate && isToday(selectedDate) && (
                  <Badge variant="secondary" className="ml-2 bg-indigo-100 text-indigo-700">Today</Badge>
                )}
              </p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-white/20 shadow-sm">
                  <div className="mx-auto w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mb-1">
                    <Clock className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <p className="text-lg font-black text-indigo-700 dark:text-indigo-300">{dayStats.events}</p>
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Events</p>
                </div>
                <div className="p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-white/20 shadow-sm">
                  <div className="mx-auto w-6 h-6 rounded-full bg-fuchsia-100 dark:bg-fuchsia-900/30 flex items-center justify-center mb-1">
                    <Target className="h-3 w-3 text-fuchsia-600 dark:text-fuchsia-400" />
                  </div>
                  <p className="text-lg font-black text-fuchsia-700 dark:text-fuchsia-300">{dayStats.tasks}</p>
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Tasks</p>
                </div>
                <div className="p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-white/20 shadow-sm">
                  <div className="mx-auto w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-1">
                    <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="text-lg font-black text-emerald-700 dark:text-emerald-300">{dayStats.completed}</p>
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Done</p>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground pl-1">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>Has events/tasks</span>
            </div>
          </CardContent>
        </Card>

        {/* Right Panel - Hourly Timeline */}
        <Card className="flex flex-col bg-white/60 dark:bg-slate-900/60 backdrop-blur-2xl border-white/20 dark:border-white/5 shadow-xl hover:shadow-2xl transition-all duration-300">
          <CardContent className="p-6 flex-1 overflow-hidden">
            <ScrollArea className="h-full pr-4">
              <HourlyTimeline
                selectedDate={selectedDate}
                onAddItem={handleAddItem}
                onEditItem={handleEditItem}
              />
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <EditorDialog
        open={isEditorOpen}
        onOpenChange={setIsEditorOpen}
        type={editorType}
        item={editingItem}
        defaultDate={defaultDate}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  );
};

export default Planner;
