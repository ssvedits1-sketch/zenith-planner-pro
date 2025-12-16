import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { VoiceRecorder } from "@/components/dairy/VoiceRecorder";
import { DairyTimeline } from "@/components/dairy/DairyTimeline";
import { EditorDialog } from "@/components/dairy/EditorDialog";
import { StreakBadge } from "@/components/streaks/StreakBadge";
import { useTasks, Task } from "@/hooks/useTasks";
import { useEvents, Event } from "@/hooks/useEvents";
import { useToast } from "@/hooks/use-toast";
import { addHours, format, addDays, subDays, isToday, startOfDay, endOfDay } from "date-fns";
import { CalendarIcon, ChevronLeft, ChevronRight, CheckCircle2, Clock, Target } from "lucide-react";
import { cn } from "@/lib/utils";

const Dairy = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorType, setEditorType] = useState<"event" | "task">("event");
  const [editingItem, setEditingItem] = useState<Event | Task | null>(null);
  const [editorDefaultDate, setEditorDefaultDate] = useState<Date>(new Date());

  const { tasks, createTask, updateTask, deleteTask } = useTasks();
  const { events, createEvent, updateEvent, deleteEvent } = useEvents();
  const { toast } = useToast();

  // Day stats
  const dayStats = useMemo(() => {
    const dayStart = startOfDay(selectedDate);
    const dayEnd = endOfDay(selectedDate);

    const dayEvents = events.filter(e => {
      const d = new Date(e.start_time);
      return d >= dayStart && d <= dayEnd;
    });

    const dayTasks = tasks.filter(t => {
      const d = new Date(t.due_date);
      return d >= dayStart && d <= dayEnd;
    });

    const completedTasks = dayTasks.filter(t => t.completed);
    const highPriority = dayTasks.filter(t => t.priority === 'high' && !t.completed);

    return {
      events: dayEvents.length,
      tasks: dayTasks.length,
      completed: completedTasks.length,
      highPriority: highPriority.length,
      completionRate: dayTasks.length > 0 ? Math.round((completedTasks.length / dayTasks.length) * 100) : 0
    };
  }, [selectedDate, events, tasks]);

  const handleTranscription = (text: string) => {
    // Create task from transcription
    createTask({
      title: text,
      description: null,
      due_date: addHours(new Date(), 1).toISOString(),
      priority: "medium",
      progress: 0,
      completed: false,
      category: "general",
      tags: [],
      recurrence_type: null,
      reminder_datetime: null,
    });

    toast({
      title: "Task added",
      description: text,
    });
  };

  const goToToday = () => setSelectedDate(new Date());
  const goToPreviousDay = () => setSelectedDate(prev => subDays(prev, 1));
  const goToNextDay = () => setSelectedDate(prev => addDays(prev, 1));

  const handleAddItem = (type: "event" | "task", date: Date) => {
    setEditorType(type);
    setEditingItem(null);
    setEditorDefaultDate(date);
    setEditorOpen(true);
  };

  const handleEditItem = (item: Event | Task) => {
    setEditingItem(item);
    setEditorOpen(true);
  };

  const handleSave = (data: any, type: "event" | "task") => {
    if (type === "event") {
      if (editingItem && "start_time" in editingItem) {
        updateEvent({
          id: editingItem.id,
          title: data.title,
          description: data.description || null,
          start_time: data.start_time.toISOString(),
          end_time: data.end_time.toISOString(),
          color: data.color,
        });
      } else {
        createEvent({
          title: data.title,
          description: data.description || null,
          start_time: data.start_time.toISOString(),
          end_time: data.end_time.toISOString(),
          color: data.color,
          is_recurring: false,
          recurrence_type: null,
        });
      }
    } else {
      if (editingItem && "due_date" in editingItem) {
        updateTask({
          id: editingItem.id,
          title: data.title,
          description: data.description || null,
          due_date: data.due_date.toISOString(),
          priority: data.priority,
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
  };

  const handleDelete = (id: string, type: "event" | "task") => {
    if (type === "event") {
      deleteEvent(id);
    } else {
      deleteTask(id);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-4xl font-black text-foreground mb-2 tracking-tight">Dairy</h1>
            <p className="text-muted-foreground">
              Your hourly timeline for focused planning
            </p>
          </div>
          <StreakBadge size="md" showLabel />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 p-1 bg-white/50 dark:bg-white/5 backdrop-blur-md rounded-2xl border border-white/20 shadow-sm">
            <Button
              variant="ghost"
              size="icon"
              onClick={goToPreviousDay}
              className="rounded-xl hover:bg-white/50"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-[180px] justify-start text-left font-semibold text-sm",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4 text-indigo-500" />
                  {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
            <Button
              variant="ghost"
              size="icon"
              onClick={goToNextDay}
              className="rounded-xl hover:bg-white/50"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Button
            variant="outline"
            onClick={goToToday}
            disabled={isToday(selectedDate)}
            className="rounded-xl border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950"
          >
            Today
          </Button>
          <VoiceRecorder onTranscriptionComplete={handleTranscription} />
        </div>
      </div>

      {/* Day Summary Stats - Unified Design */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-white/20 dark:border-white/5 shadow-sm hover:shadow-lg hover:scale-105 transition-all duration-300 group">
          <CardContent className="p-4 text-center">
            <div className="mx-auto w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <Clock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <p className="text-2xl font-black text-indigo-700 dark:text-indigo-300">{dayStats.events}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Events</p>
          </CardContent>
        </Card>
        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-white/20 dark:border-white/5 shadow-sm hover:shadow-lg hover:scale-105 transition-all duration-300 group">
          <CardContent className="p-4 text-center">
            <div className="mx-auto w-10 h-10 rounded-2xl bg-fuchsia-500/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <Target className="h-5 w-5 text-fuchsia-600 dark:text-fuchsia-400" />
            </div>
            <p className="text-2xl font-black text-fuchsia-700 dark:text-fuchsia-300">{dayStats.tasks}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Tasks</p>
          </CardContent>
        </Card>
        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-white/20 dark:border-white/5 shadow-sm hover:shadow-lg hover:scale-105 transition-all duration-300 group">
          <CardContent className="p-4 text-center">
            <div className="mx-auto w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300">{dayStats.completed}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Done</p>
          </CardContent>
        </Card>
        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-white/20 dark:border-white/5 shadow-sm hover:shadow-lg hover:scale-105 transition-all duration-300 group">
          <CardContent className="p-4 text-center">
            <div className="mx-auto w-10 h-10 rounded-2xl bg-rose-500/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <span className="font-black text-rose-600">!</span>
            </div>
            <p className="text-2xl font-black text-rose-700 dark:text-rose-300">{dayStats.highPriority}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Priority</p>
          </CardContent>
        </Card>
        <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-white/20 dark:border-white/5 shadow-sm hover:shadow-lg hover:scale-105 transition-all duration-300 group">
          <CardContent className="p-4 text-center">
            <div className="mx-auto w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <span className="font-bold text-amber-600">%</span>
            </div>
            <div className="text-2xl font-black text-amber-700 dark:text-amber-300">{dayStats.completionRate}%</div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Rate</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-2xl border-none bg-white/60 dark:bg-slate-900/60 backdrop-blur-2xl ring-1 ring-white/20 h-full">
        <CardContent className="p-6">
          <ScrollArea className="h-[600px] pr-4">
            <DairyTimeline
              selectedDate={selectedDate}
              onAddItem={handleAddItem}
              onEditItem={handleEditItem}
            />
          </ScrollArea>
        </CardContent>
      </Card>

      <EditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        type={editorType}
        item={editingItem}
        defaultDate={editorDefaultDate}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  );
};

export default Dairy;
