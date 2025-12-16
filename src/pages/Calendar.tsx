import { useState, useMemo } from "react";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Plus, Clock, CheckCircle2, Target, TrendingUp } from "lucide-react";
import { format, startOfDay, endOfDay, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from "date-fns";
import { useEvents, Event } from "@/hooks/useEvents";
import { useTasks, Task } from "@/hooks/useTasks";
import { EditorDialog } from "@/components/dairy/EditorDialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { StreakBadge } from "@/components/streaks/StreakBadge";
import { cn } from "@/lib/utils";

const Calendar = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editorType, setEditorType] = useState<"event" | "task">("event");
  const [editingItem, setEditingItem] = useState<Event | Task | null>(null);

  const { events, createEvent, updateEvent, deleteEvent } = useEvents();
  const { tasks, createTask, updateTask, deleteTask } = useTasks();

  const holidays = [
    { date: new Date(2025, 0, 26), name: "Republic Day", type: "holiday" },
    { date: new Date(2025, 2, 25), name: "Holi", type: "festival" },
  ];

  // Get events and tasks for selected date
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

  // Calculate dates with items for calendar highlighting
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

  // Monthly stats
  const monthStats = useMemo(() => {
    if (!selectedDate) return { events: 0, tasks: 0, completed: 0, rate: 0 };
    const monthStart = startOfMonth(selectedDate);
    const monthEnd = endOfMonth(selectedDate);

    const monthEvents = events.filter(e => {
      const d = new Date(e.start_time);
      return d >= monthStart && d <= monthEnd;
    });

    const monthTasks = tasks.filter(t => {
      const d = new Date(t.due_date);
      return d >= monthStart && d <= monthEnd;
    });

    const completed = monthTasks.filter(t => t.completed).length;

    return {
      events: monthEvents.length,
      tasks: monthTasks.length,
      completed,
      rate: monthTasks.length > 0 ? Math.round((completed / monthTasks.length) * 100) : 0
    };
  }, [selectedDate, events, tasks]);

  const handleAddEvent = () => {
    setEditorType("event");
    setEditingItem(null);
    setIsEditorOpen(true);
  };

  const handleAddTask = () => {
    setEditorType("task");
    setEditingItem(null);
    setIsEditorOpen(true);
  };

  const handleEditItem = (item: any, type: "event" | "task") => {
    setEditorType(type);
    setEditingItem(item);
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

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-foreground mb-2 tracking-tight">Calendar</h1>
          <p className="text-muted-foreground">
            View your schedule and important dates
          </p>
        </div>
        <StreakBadge size="md" showLabel />
      </div>

      {/* Monthly Stats - Glass Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-white/20 dark:border-white/5 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                <Clock className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <p className="text-3xl font-black text-indigo-700 dark:text-indigo-300">{monthStats.events}</p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Events</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-white/20 dark:border-white/5 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-fuchsia-500/10 flex items-center justify-center">
                <Target className="h-6 w-6 text-fuchsia-600 dark:text-fuchsia-400" />
              </div>
              <div>
                <p className="text-3xl font-black text-fuchsia-700 dark:text-fuchsia-300">{monthStats.tasks}</p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Tasks</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-white/20 dark:border-white/5 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-3xl font-black text-emerald-700 dark:text-emerald-300">{monthStats.completed}</p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Done</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-white/20 dark:border-white/5 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-3xl font-black text-amber-700 dark:text-amber-300">{monthStats.rate}%</p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Calendar - Premium Glass Card */}
        <Card className="lg:col-span-2 border-none shadow-2xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-3xl overflow-hidden ring-1 ring-white/20 dark:ring-white/5">
          <CardHeader className="pb-2 border-b border-white/10">
            <CardTitle className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 font-bold text-2xl">
              {selectedDate ? format(selectedDate, "MMMM yyyy") : "Select a date"}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center p-6">
            <CalendarComponent
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-xl border-none p-4 w-full"
              classNames={{
                day_selected: "bg-indigo-600 text-white hover:bg-indigo-600 hover:text-white focus:bg-indigo-600 focus:text-white shadow-lg shadow-indigo-500/50",
                day_today: "bg-indigo-100 text-indigo-900 font-bold",
              }}
              modifiers={{
                hasEvent: datesWithItems,
              }}
              modifiersClassNames={{
                hasEvent: 'after:absolute after:bottom-1.5 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:rounded-full after:bg-indigo-500 after:shadow-[0_0_8px_rgba(99,102,241,0.6)]'
              }}
            />
          </CardContent>
        </Card>

        {/* Daily Plan Sidebar - Glassmorphism */}
        <Card className="h-[calc(100vh-12rem)] border-none shadow-xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl ring-1 ring-white/20 dark:ring-white/5">
          <CardHeader className="border-b border-white/10 pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold">
                {selectedDate ? format(selectedDate, "EEEE, MMM d") : "Select a date"}
              </CardTitle>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" onClick={handleAddEvent} className="h-8 w-8 hover:bg-white/20 hover:text-indigo-600 rounded-full transition-colors">
                  <Plus className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <ScrollArea className="h-[calc(100vh-18rem)] pr-3">
              <div className="space-y-6">
                {/* Holidays/Festivals */}
                {holidays.some(h => isSameDay(h.date, selectedDate || new Date())) && (
                  <div>
                    <h3 className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-3">Special Days</h3>
                    <div className="space-y-2">
                      {holidays
                        .filter(h => isSameDay(h.date, selectedDate || new Date()))
                        .map((holiday, i) => (
                          <Badge key={i} variant={holiday.type === "holiday" ? "destructive" : "default"} className="py-1 px-3">
                            {holiday.name}
                          </Badge>
                        ))}
                    </div>
                  </div>
                )}

                {/* Events */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">Events</h3>
                    <Button size="sm" variant="ghost" onClick={handleAddEvent} className="h-6 text-xs hover:text-indigo-600">
                      <Plus className="h-3 w-3 mr-1" />
                      Add
                    </Button>
                  </div>
                  {dayItems.events.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-white/5 border border-dashed border-slate-200 dark:border-white/10 text-center">
                      <p className="text-xs text-muted-foreground">No events scheduled</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dayItems.events.map((event) => (
                        <div
                          key={event.id}
                          onClick={() => handleEditItem(event, "event")}
                          className="p-3 rounded-xl bg-white/60 dark:bg-white/5 border border-white/20 shadow-sm hover:shadow-md hover:scale-[1.02] cursor-pointer transition-all group relative overflow-hidden"
                        >
                          <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: event.color }} />
                          <div className="pl-3">
                            <p className="font-bold text-sm text-foreground group-hover:text-indigo-600 transition-colors">{event.title}</p>
                            {event.description && (
                              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                                {event.description}
                              </p>
                            )}
                            <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-indigo-500/80">
                              <Clock className="h-3 w-3" />
                              {format(new Date(event.start_time), "h:mm a")} - {format(new Date(event.end_time), "h:mm a")}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Tasks */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">Tasks</h3>
                    <Button size="sm" variant="ghost" onClick={handleAddTask} className="h-6 text-xs hover:text-indigo-600">
                      <Plus className="h-3 w-3 mr-1" />
                      Add
                    </Button>
                  </div>
                  {dayItems.tasks.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-white/5 border border-dashed border-slate-200 dark:border-white/10 text-center">
                      <p className="text-xs text-muted-foreground">No tasks due</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dayItems.tasks.map((task) => (
                        <div
                          key={task.id}
                          onClick={() => handleEditItem(task, "task")}
                          className="p-3 rounded-xl bg-white/60 dark:bg-white/5 border border-white/20 shadow-sm hover:shadow-md hover:scale-[1.02] cursor-pointer transition-all pl-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 mb-1">
                              <div className={cn(
                                "w-1.5 h-1.5 rounded-full",
                                task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
                              )} />
                              <p className="font-bold text-sm text-foreground flex-1">{task.title}</p>
                            </div>
                            <Badge variant="outline" className="text-[10px] uppercase tracking-wider border-slate-200 dark:border-white/10 text-slate-500">
                              {(task as any).category || 'gen'}
                            </Badge>
                          </div>
                          {task.description && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-1 pl-3.5">
                              {task.description}
                            </p>
                          )}
                          {(task as any).tags?.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2 pl-3.5">
                              {(task as any).tags.slice(0, 3).map((tag: string) => (
                                <span key={tag} className="text-[10px] text-slate-400">
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <EditorDialog
        key={editorType}
        open={isEditorOpen}
        onOpenChange={setIsEditorOpen}
        type={editorType}
        item={editingItem}
        defaultDate={selectedDate || new Date()}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  );
};

export default Calendar;
