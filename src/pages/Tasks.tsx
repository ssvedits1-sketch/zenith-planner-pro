import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Calendar, Trash2, Edit, Tag, Filter, ArrowUpDown, Clock, Bell, CheckCircle2 } from "lucide-react";
import { EditorDialog } from "@/components/dairy/EditorDialog";
import { useTasks, Task } from "@/hooks/useTasks";
import { useEvents, Event } from "@/hooks/useEvents";
import { format, isPast, isToday } from "date-fns";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LottieAnimation } from "@/components/animations/LottieAnimation";
import { StreakBadge } from "@/components/streaks/StreakBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const categoryColors: Record<string, string> = {
  general: "bg-gray-500",
  work: "bg-blue-500",
  personal: "bg-green-500",
  health: "bg-red-500",
  finance: "bg-yellow-500",
  education: "bg-purple-500",
  shopping: "bg-pink-500",
  travel: "bg-cyan-500",

};

const Tasks = () => {
  const { tasks, isLoading, createTask, updateTask, deleteTask } = useTasks();
  const { createEvent, updateEvent, deleteEvent } = useEvents();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editorType, setEditorType] = useState<"event" | "task">("task");
  const [editingItem, setEditingItem] = useState<Task | Event | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("due_date");

  const filteredTasks = useMemo(() => {
    let filtered = categoryFilter === "all"
      ? tasks
      : tasks.filter(t => (t as any).category === categoryFilter);

    // Sort tasks
    return filtered.sort((a, b) => {
      if (sortBy === "due_date") {
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      } else if (sortBy === "priority") {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return (priorityOrder[a.priority as keyof typeof priorityOrder] || 3) -
          (priorityOrder[b.priority as keyof typeof priorityOrder] || 3);
      } else if (sortBy === "created") {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      return 0;
    });
  }, [tasks, categoryFilter, sortBy]);

  const activeTasks = filteredTasks.filter(task => !task.completed);
  const completedTasks = filteredTasks.filter(task => task.completed);

  // Stats
  const overdueTasks = activeTasks.filter(t => isPast(new Date(t.due_date)) && !isToday(new Date(t.due_date)));
  const todayTasks = activeTasks.filter(t => isToday(new Date(t.due_date)));
  const tasksWithReminders = activeTasks.filter(t => t.reminder_datetime);

  const handleAddTask = () => {
    setEditorType("task");
    setEditingItem(null);
    setIsEditorOpen(true);
  };



  const handleEditTask = (task: Task) => {
    setEditorType("task");
    setEditingItem(task);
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

  const toggleTask = (task: Task) => {
    updateTask({
      id: task.id,
      completed: !task.completed,
      progress: !task.completed ? 100 : 0,
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "destructive";
      case "medium": return "default";
      case "low": return "secondary";
      default: return "secondary";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LottieAnimation type="loading" className="w-24 h-24" />
      </div>
    );
  }

  // Calculate completion percentage
  const totalTasks = tasks.length;
  const completedCount = completedTasks.length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  // Time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: "Good Morning", emoji: "☀️" };
    if (hour < 17) return { text: "Good Afternoon", emoji: "🌤️" };
    if (hour < 21) return { text: "Good Evening", emoji: "🌅" };
    return { text: "Night Owl Mode", emoji: "🦉" };
  };
  const greeting = getGreeting();

  // Achievement message based on progress
  const getAchievementMessage = () => {
    if (completionPercentage === 100) return { text: "Perfect Score! 🏆", color: "from-amber-400 to-yellow-500" };
    if (completionPercentage >= 75) return { text: "Almost There! 🔥", color: "from-orange-400 to-red-500" };
    if (completionPercentage >= 50) return { text: "Halfway Hero! 💪", color: "from-emerald-400 to-teal-500" };
    if (completionPercentage >= 25) return { text: "Good Start! 🌱", color: "from-green-400 to-emerald-500" };
    return { text: "Let's Begin! 🚀", color: "from-blue-400 to-indigo-500" };
  };
  const achievement = getAchievementMessage();

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Hero Section - Enhanced */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 p-8 md:p-10 shadow-2xl shadow-purple-500/25">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Gradient orbs */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-400/10 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '0.5s' }} />

          {/* Floating icons */}
          <div className="absolute top-8 right-[15%] opacity-20 animate-bounce" style={{ animationDuration: '3s' }}>
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>
          <div className="absolute bottom-16 right-[25%] opacity-15 animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <div className="absolute top-1/3 left-[10%] opacity-10 animate-bounce" style={{ animationDuration: '3.5s', animationDelay: '0.5s' }}>
            <Clock className="w-10 h-10 text-white" />
          </div>
          <div className="absolute bottom-8 left-[20%] opacity-15 animate-bounce" style={{ animationDuration: '4.5s', animationDelay: '2s' }}>
            <Tag className="w-5 h-5 text-white" />
          </div>

          {/* Sparkle particles */}
          <div className="absolute top-12 left-[30%] w-2 h-2 bg-white/40 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
          <div className="absolute top-24 right-[40%] w-1.5 h-1.5 bg-white/30 rounded-full animate-ping" style={{ animationDuration: '3s', animationDelay: '1s' }} />
          <div className="absolute bottom-20 left-[45%] w-2 h-2 bg-white/35 rounded-full animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }} />
          <div className="absolute top-1/2 right-[20%] w-1 h-1 bg-white/50 rounded-full animate-ping" style={{ animationDuration: '1.5s', animationDelay: '0.3s' }} />

          {/* Grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px]" />

          {/* Shimmer effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_3s_infinite]" style={{ animationTimingFunction: 'ease-in-out' }} />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          {/* Left content */}
          <div className="flex-1 space-y-5">
            {/* Top badges row */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/10 shadow-lg">
                <CheckCircle2 className="w-6 h-6 text-white" />
              </div>
              <StreakBadge size="md" showLabel />
              {/* Achievement badge */}
              <div className={cn(
                "px-3 py-1.5 rounded-full bg-gradient-to-r text-white text-xs font-bold shadow-lg animate-pulse",
                achievement.color
              )}>
                {achievement.text}
              </div>
            </div>

            {/* Time greeting */}
            <div className="flex items-center gap-2 text-white/70 text-sm font-medium">
              <span className="text-lg">{greeting.emoji}</span>
              <span>{greeting.text}</span>
              <span className="text-white/40">•</span>
              <span>{format(new Date(), "EEEE, MMMM d")}</span>
            </div>

            {/* Main heading */}
            <div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight mb-3 drop-shadow-lg">
                Task Manager
              </h1>
              <p className="text-white/80 text-lg max-w-lg leading-relaxed">
                Stay organized and boost your productivity. Track, manage, and <span className="font-bold text-white">conquer your goals</span>.
              </p>
            </div>

            {/* Quick action buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                onClick={handleAddTask}
                size="lg"
                className="gap-2 rounded-full bg-white text-violet-700 hover:bg-white/90 hover:scale-105 shadow-xl shadow-black/20 font-bold transition-all duration-300 group"
              >
                <Plus className="h-5 w-5 group-hover:rotate-90 transition-transform duration-300" />
                Create New Task
              </Button>


              <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-colors cursor-pointer group">
                <Bell className="h-4 w-4 text-white/70 group-hover:text-white transition-colors" />
                <span className="text-white/90 text-sm font-medium">{tasksWithReminders.length} reminders</span>
              </div>
              {overdueTasks.length > 0 && (
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-rose-500/30 backdrop-blur-sm border border-rose-400/30 animate-pulse">
                  <Clock className="h-4 w-4 text-rose-200" />
                  <span className="text-white text-sm font-bold">{overdueTasks.length} overdue</span>
                </div>
              )}
            </div>
          </div>

          {/* Right content - Stats cards */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-4 w-full lg:w-auto">
            {/* Progress Ring Card - Enhanced */}
            <div className="flex items-center gap-6 p-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/15 transition-all duration-300 group shadow-lg">
              <div className="relative w-24 h-24">
                {/* Glow effect behind ring */}
                <div className="absolute inset-0 bg-white/20 rounded-full blur-xl group-hover:bg-white/30 transition-all" />
                <svg className="w-24 h-24 -rotate-90 relative z-10" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="rgba(255,255,255,0.15)"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="url(#progressGradient)"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${completionPercentage * 2.51} 251`}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out drop-shadow-lg"
                  />
                  <defs>
                    <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="100%" stopColor="#fce7f3" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <div className="text-center">
                    <span className="text-2xl font-black text-white drop-shadow-lg">{completionPercentage}%</span>
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">Overall Progress</p>
                <p className="text-white text-3xl font-black">{completedCount}<span className="text-white/50 text-xl">/{totalTasks}</span></p>
                <p className="text-white/50 text-xs">tasks completed</p>
              </div>
            </div>

            {/* Mini stats row - Enhanced */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-center hover:bg-white/15 hover:scale-105 transition-all duration-300 cursor-pointer group shadow-lg">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Calendar className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform" />
                </div>
                <p className="text-3xl font-black text-white">{todayTasks.length}</p>
                <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">Due Today</p>
              </div>
              <div className={cn(
                "p-5 rounded-xl backdrop-blur-sm border text-center hover:scale-105 transition-all duration-300 cursor-pointer group shadow-lg",
                overdueTasks.length > 0
                  ? "bg-rose-500/30 border-rose-400/30 hover:bg-rose-500/40"
                  : "bg-emerald-500/20 border-emerald-400/30 hover:bg-emerald-500/30"
              )}>
                <div className="flex items-center justify-center gap-2 mb-1">
                  {overdueTasks.length > 0 ? (
                    <Clock className="w-4 h-4 text-rose-300 group-hover:scale-110 transition-transform animate-pulse" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 group-hover:scale-110 transition-transform" />
                  )}
                </div>
                <p className="text-3xl font-black text-white">{overdueTasks.length}</p>
                <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">
                  {overdueTasks.length > 0 ? "Overdue" : "On Track"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between flex-wrap gap-4 p-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 backdrop-blur-md border border-white/20 dark:border-white/5">
        <div className="flex items-center gap-3 flex-wrap">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[140px] rounded-full border-none bg-white/80 dark:bg-white/10 backdrop-blur-md shadow-sm">
              <ArrowUpDown className="h-4 w-4 mr-2 text-primary" />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="due_date">Due Date</SelectItem>
              <SelectItem value="priority">Priority</SelectItem>
              <SelectItem value="created">Recent</SelectItem>
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[180px] rounded-full border-none bg-white/80 dark:bg-white/10 backdrop-blur-md shadow-sm">
              <Filter className="h-4 w-4 mr-2 text-primary" />
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="general">General</SelectItem>
              <SelectItem value="work">Work</SelectItem>
              <SelectItem value="personal">Personal</SelectItem>
              <SelectItem value="health">Health</SelectItem>
              <SelectItem value="finance">Finance</SelectItem>
              <SelectItem value="education">Education</SelectItem>
              <SelectItem value="shopping">Shopping</SelectItem>
              <SelectItem value="travel">Travel</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <span className="font-medium">{activeTasks.length}</span> active tasks
        </div>
      </div>


      <div className="grid gap-6 lg:grid-cols-2">
        {/* Active Tasks - Glassmorphism List */}
        <Card className="h-[calc(100vh-18rem)] border-none shadow-xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="font-bold text-xl">To Do</span>
              <Badge variant="secondary" className="rounded-full px-3">{activeTasks.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[calc(100vh-26rem)] pr-4">
              <div className="space-y-3">
                {activeTasks.length === 0 ? (
                  <div className="text-center py-12 flex flex-col items-center justify-center">
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-full mb-4">
                      <CheckCircle2 className="h-12 w-12 text-indigo-300" />
                    </div>
                    <p className="text-slate-900 dark:text-white font-bold text-lg">All tasks completed!</p>
                    <p className="text-sm text-slate-500 mt-1 max-w-xs">You're all caught up. Take a break or create a new task to stay ahead.</p>
                  </div>
                ) : (
                  activeTasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-4 rounded-2xl border border-white/40 dark:border-white/5 bg-white/60 dark:bg-white/5 hover:bg-white/80 dark:hover:bg-white/10 transition-all group hover:scale-[1.01] hover:shadow-elegant shadow-sm backdrop-blur-sm"
                    >
                      <div className="flex items-start gap-4">
                        <div className="mt-1">
                          <Checkbox
                            checked={task.completed}
                            onCheckedChange={() => toggleTask(task)}
                            className="h-5 w-5 rounded-md border-2 border-indigo-400 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600"
                          />
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1.5">
                                <div className={cn(
                                  "w-2 h-2 rounded-full ring-2 ring-white/50",
                                  categoryColors[(task as any).category || 'general']
                                )} />
                                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                  {(task as any).category || 'general'}
                                </span>
                              </div>
                              <p className="font-bold text-slate-800 dark:text-slate-100 text-lg leading-tight">{task.title}</p>
                              {task.description && (
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                  {task.description}
                                </p>
                              )}
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600"
                                onClick={() => handleEditTask(task)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600"
                                onClick={() => deleteTask(task.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          {/* Tags */}
                          {(task as any).tags?.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {(task as any).tags.map((tag: string) => (
                                <Badge key={tag} variant="secondary" className="text-[10px] py-0 h-5 px-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-none">
                                  <Tag className="h-2.5 w-2.5 mr-1" />
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-white/5 mt-2">
                            <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
                              <div className={cn(
                                "flex items-center gap-1.5 px-2 py-1 rounded-md",
                                isPast(new Date(task.due_date)) && !isToday(new Date(task.due_date)) ? "bg-red-50 text-red-600" : "bg-slate-100 dark:bg-white/5"
                              )}>
                                <Calendar className="h-3.5 w-3.5" />
                                {format(new Date(task.due_date), "MMM d")}
                              </div>
                              <Badge variant={getPriorityColor(task.priority)} className="shadow-none font-bold">
                                {task.priority}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                              <span>{task.progress}%</span>
                              <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-indigo-500 rounded-full"
                                  style={{ width: `${task.progress}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Completed Tasks */}
        <Card className="h-[calc(100vh-18rem)] border-none shadow-xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="font-bold text-xl text-slate-600 dark:text-slate-300">Completed</span>
              <Badge variant="outline" className="rounded-full px-3">{completedTasks.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[calc(100vh-26rem)] pr-4">
              <div className="space-y-3">
                {completedTasks.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="opacity-50 grayscale">
                      <LottieAnimation type="celebration" className="h-32 mb-4 mx-auto" />
                    </div>
                    <p className="text-muted-foreground font-medium">No completed tasks yet</p>
                    <p className="text-sm text-muted-foreground mt-2">Finish a task to start your streak!</p>
                  </div>
                ) : (
                  completedTasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-4 rounded-2xl border border-transparent bg-slate-50/50 dark:bg-white/5 opacity-75 hover:opacity-100 transition-all"
                    >
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={true}
                          onCheckedChange={() => toggleTask(task)}
                          className="mt-1 data-[state=checked]:bg-slate-400 data-[state=checked]:border-slate-400"
                        />
                        <div className="flex-1 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <p className="font-medium line-through text-slate-500">
                                {task.title}
                              </p>
                              {task.description && (
                                <p className="text-sm text-slate-400 mt-1 line-clamp-1 line-through">
                                  {task.description}
                                </p>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-slate-400 hover:text-red-500"
                              onClick={() => deleteTask(task.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-slate-400">
                            <div className="flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              To Done
                            </div>
                            <Badge variant="secondary" className="bg-slate-100 dark:bg-white/10 text-slate-500">{task.priority}</Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <EditorDialog
        open={isEditorOpen}
        onOpenChange={setIsEditorOpen}
        type={editorType}
        item={editingItem}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  );
};

export default Tasks;
