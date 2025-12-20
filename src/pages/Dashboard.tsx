import {
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  ResponsiveContainer
} from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LottieAnimation } from "@/components/animations/LottieAnimation";
import { ProductivityChart } from "@/components/dashboard/ProductivityChart";
import { StreakDisplay } from "@/components/streaks/StreakDisplay";
import { AdsCarousel } from "@/components/dashboard/AdsCarousel";
import { Leaderboard } from "@/components/streaks/Leaderboard";
import { StreakBadge } from "@/components/streaks/StreakBadge";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Calendar,
  Cloud,
  TrendingUp,
  CheckCircle2,
  Clock,
  BarChart3,
  Plus,
  Bell,
  Zap,
  Timer,
  Settings2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { format, isToday, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isSameDay } from "date-fns";
import { useEvents, Event } from "@/hooks/useEvents";
import { useTasks, Task } from "@/hooks/useTasks";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useState, useMemo, useEffect } from "react";
import { EditorDialog } from "@/components/dairy/EditorDialog";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { GamificationWidget } from "@/components/gamification/GamificationWidget";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WeekStrip } from "@/components/dashboard/WeekStrip";
import { NotificationCenter } from "@/components/dashboard/NotificationCenter";

type WidgetId = 'hero' | 'gamification' | 'ads' | 'calendar_strip' | 'progress' | 'tabs';

interface WidgetConfig {
  id: WidgetId;
  label: string;
  visible: boolean;
}

const DEFAULT_LAYOUT: WidgetConfig[] = [
  { id: 'hero', label: 'Greeting Header', visible: true },
  { id: 'gamification', label: 'Gamification & Level', visible: true },
  { id: 'ads', label: 'Promotions', visible: true },
  { id: 'calendar_strip', label: 'Weekly Calendar', visible: true },
  { id: 'progress', label: 'Daily Progress', visible: true },
  { id: 'tabs', label: 'Schedule & Tasks', visible: true },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(() => {
    try {
      const saved = localStorage.getItem('zenith-dashboard-date');
      return saved ? new Date(saved) : new Date();
    } catch {
      return new Date();
    }
  });

  useEffect(() => {
    localStorage.setItem('zenith-dashboard-date', selectedDate.toISOString());
  }, [selectedDate]);
  const today = new Date();
  const { events, isLoading: eventsLoading, createEvent, updateEvent, deleteEvent } = useEvents();
  const { tasks, isLoading: tasksLoading, createTask, updateTask, deleteTask } = useTasks();
  const { profile } = useUserProfile();
  const { t } = useLanguage();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editorType, setEditorType] = useState<"event" | "task">("task");
  const [editingItem, setEditingItem] = useState<Event | Task | null>(null);

  // Layout State
  const [layout, setLayout] = useState<WidgetConfig[]>(DEFAULT_LAYOUT);
  const [showCustomize, setShowCustomize] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('dashboard_layout');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const validIds: WidgetId[] = ['hero', 'gamification', 'ads', 'calendar_strip', 'progress', 'tabs'];

        // 1. Keep valid saved widgets
        let newLayout = parsed.filter((w: any) => validIds.includes(w.id));

        // 2. Find missing widgets from DEFAULT_LAYOUT
        const savedIds = newLayout.map((w: any) => w.id);
        const missingWidgets = DEFAULT_LAYOUT.filter(w => !savedIds.includes(w.id));

        // 3. Add missing widgets
        if (missingWidgets.length > 0) {
          newLayout = [...newLayout, ...missingWidgets];
        }

        // 4. Force hero to be visible if it's currently hidden (as per user request to add it)
        newLayout = newLayout.map(w => w.id === 'hero' ? { ...w, visible: true } : w);

        setLayout(newLayout);
      } catch (e) {
        console.error("Failed to parse layout", e);
        setLayout(DEFAULT_LAYOUT);
      }
    }
  }, []);

  // Daily Focus State
  const [dailyFocus, setDailyFocus] = useState(() => {
    return localStorage.getItem('zenith-daily-focus') || "Productivity Master";
  });
  const [isFocusDialogOpen, setIsFocusDialogOpen] = useState(false);
  const [focusInput, setFocusInput] = useState(dailyFocus);

  const handleSaveFocus = () => {
    setDailyFocus(focusInput);
    localStorage.setItem('zenith-daily-focus', focusInput);
    setIsFocusDialogOpen(false);
    toast.success("Daily focus set!");
  };

  const updateLayout = (newLayout: WidgetConfig[]) => {
    setLayout(newLayout);
    localStorage.setItem('dashboard_layout', JSON.stringify(newLayout));
  };

  const toggleWidget = (id: WidgetId) => {
    const newLayout = layout.map(w => w.id === id ? { ...w, visible: !w.visible } : w);
    updateLayout(newLayout);
  };

  const moveWidget = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === layout.length - 1) return;

    const newLayout = [...layout];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newLayout[index], newLayout[targetIndex]] = [newLayout[targetIndex], newLayout[index]];
    updateLayout(newLayout);
  };

  const currentDayEvents = useMemo(() => {
    return events.filter(event =>
      isSameDay(new Date(event.start_time), selectedDate)
    ).sort((a, b) =>
      new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
    );
  }, [events, selectedDate]);

  const currentDayTasks = useMemo(() => {
    return tasks.filter(task =>
      isSameDay(new Date(task.due_date), selectedDate) && !task.completed
    ).sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return (priorityOrder[a.priority as keyof typeof priorityOrder] || 3) -
        (priorityOrder[b.priority as keyof typeof priorityOrder] || 3);
    });
  }, [tasks, selectedDate]);

  const weeklyStats = useMemo(() => {
    const weekStart = startOfWeek(today);
    const weekEnd = endOfWeek(today);

    const weekEvents = events.filter(event => {
      const eventDate = new Date(event.start_time);
      return eventDate >= weekStart && eventDate <= weekEnd;
    });

    const weekTasks = tasks.filter(task => {
      const taskDate = new Date(task.due_date);
      return taskDate >= weekStart && taskDate <= weekEnd;
    });

    const completedTasks = weekTasks.filter(t => t.completed).length;

    return {
      events: weekEvents.length,
      tasks: weekTasks.length,
      completed: completedTasks,
      completion: weekTasks.length > 0 ? Math.round((completedTasks / weekTasks.length) * 100) : 0
    };
  }, [events, tasks, today]);

  const taskCompletionData = [
    {
      name: 'completed',
      value: weeklyStats.completion,
      fill: '#8b5cf6', // Primary Purple
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-destructive text-destructive-foreground';
      case 'medium': return 'bg-warning text-warning-foreground';
      case 'low': return 'bg-accent text-accent-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const handleEditEvent = (event: Event) => {
    setEditorType("event");
    setEditingItem(event);
    setIsEditorOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditorType("task");
    setEditingItem(task);
    setIsEditorOpen(true);
  };

  const handleCreateNew = (type: "event" | "task") => {
    setEditorType(type);
    setEditingItem(null);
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
          priority: data.priority, // Fix priority being passed incorrectly as string literal vs type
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

  // Time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: "Good Morning", emoji: "☀️", period: "morning" };
    if (hour < 17) return { text: "Good Afternoon", emoji: "🌤️", period: "afternoon" };
    if (hour < 21) return { text: "Good Evening", emoji: "🌅", period: "evening" };
    return { text: "Night Owl Mode", emoji: "🦉", period: "night" };
  };
  const greeting = getGreeting();

  // Calculate productivity score
  const productivityScore = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    if (totalTasks === 0) return 0;
    return Math.round((completedTasks / totalTasks) * 100);
  }, [tasks]);

  // Get motivational message based on score
  const getMotivationalMessage = () => {
    if (productivityScore === 100) return "🏆 Perfect! You're unstoppable!";
    if (productivityScore >= 75) return "🔥 Amazing progress! Keep pushing!";
    if (productivityScore >= 50) return "💪 Halfway there! You got this!";
    if (productivityScore >= 25) return "🌱 Good start! Let's build momentum!";
    return "🚀 Ready to conquer today?";
  };

  // Get time-based gradient colors
  const getHeroGradient = () => {
    const hour = new Date().getHours();
    if (hour < 6) return "from-indigo-900 via-purple-900 to-slate-900"; // Night
    if (hour < 12) return "from-amber-400 via-orange-500 to-rose-500"; // Morning
    if (hour < 17) return "from-sky-400 via-blue-500 to-indigo-600"; // Afternoon
    if (hour < 21) return "from-violet-600 via-purple-600 to-fuchsia-600"; // Evening
    return "from-slate-800 via-purple-900 to-indigo-950"; // Late Night
  };

  // Render Functions for Widgets
  const renderHero = () => (
    <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-purple-500/20 animate-fade-in group/hero">
      {/* Animated Gradient Background - Time-based */}
      <div className={cn(
        "absolute inset-0 bg-gradient-to-br transition-all duration-1000",
        getHeroGradient()
      )} />

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Gradient Orbs with Parallax */}
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse group-hover/hero:scale-110 transition-transform duration-700" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-pink-500/20 rounded-full blur-3xl animate-pulse group-hover/hero:scale-110 transition-transform duration-700" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-400/15 rounded-full blur-2xl animate-pulse group-hover/hero:scale-125 transition-transform duration-700" style={{ animationDelay: '0.5s' }} />

        {/* Floating Icons with Enhanced Animation */}
        <div className="absolute top-10 right-[20%] opacity-20 animate-bounce group-hover/hero:opacity-30 transition-opacity" style={{ animationDuration: '3s' }}>
          <CheckCircle2 className="w-8 h-8 text-white drop-shadow-lg" />
        </div>
        <div className="absolute bottom-12 right-[30%] opacity-15 animate-bounce group-hover/hero:opacity-25 transition-opacity" style={{ animationDuration: '4s', animationDelay: '1s' }}>
          <Calendar className="w-6 h-6 text-white drop-shadow-lg" />
        </div>
        <div className="absolute top-1/3 left-[8%] opacity-10 animate-bounce group-hover/hero:opacity-20 transition-opacity" style={{ animationDuration: '3.5s', animationDelay: '0.5s' }}>
          <Clock className="w-10 h-10 text-white drop-shadow-lg" />
        </div>
        <div className="absolute bottom-8 left-[15%] opacity-15 animate-bounce group-hover/hero:opacity-25 transition-opacity" style={{ animationDuration: '4.5s', animationDelay: '2s' }}>
          <TrendingUp className="w-5 h-5 text-white drop-shadow-lg" />
        </div>
        <div className="absolute top-16 left-[40%] opacity-10 animate-bounce group-hover/hero:opacity-20 transition-opacity" style={{ animationDuration: '5s', animationDelay: '1.5s' }}>
          <Zap className="w-7 h-7 text-white drop-shadow-lg" />
        </div>

        {/* Enhanced Sparkle Particles */}
        <div className="absolute top-14 left-[25%] w-2 h-2 bg-white/40 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
        <div className="absolute top-28 right-[35%] w-1.5 h-1.5 bg-white/30 rounded-full animate-ping" style={{ animationDuration: '3s', animationDelay: '1s' }} />
        <div className="absolute bottom-24 left-[50%] w-2 h-2 bg-white/35 rounded-full animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }} />
        <div className="absolute top-1/2 right-[15%] w-1 h-1 bg-white/50 rounded-full animate-ping" style={{ animationDuration: '1.5s', animationDelay: '0.3s' }} />
        <div className="absolute bottom-16 right-[45%] w-1.5 h-1.5 bg-white/25 rounded-full animate-ping" style={{ animationDuration: '2.8s', animationDelay: '0.8s' }} />
        <div className="absolute top-20 left-[60%] w-1 h-1 bg-yellow-300/40 rounded-full animate-ping" style={{ animationDuration: '2.2s', animationDelay: '0.7s' }} />
        <div className="absolute bottom-32 right-[20%] w-2 h-2 bg-cyan-300/30 rounded-full animate-ping" style={{ animationDuration: '3.5s', animationDelay: '1.2s' }} />

        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] opacity-50" />

        {/* Enhanced Shimmer Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-[shimmer_4s_infinite]" style={{ animationTimingFunction: 'ease-in-out' }} />

        {/* Radial Glow */}
        <div className="absolute inset-0 bg-radial-gradient from-white/5 via-transparent to-transparent" />
      </div>

      {/* Top Bar - Weather & Settings */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20">
        {/* Weather Widget Placeholder */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-lg hover:bg-white/15 transition-all duration-300 cursor-pointer group/weather">
          <Cloud className="h-4 w-4 text-white/80 group-hover/weather:scale-110 transition-transform" />
          <span className="text-sm font-semibold text-white/90">24°C</span>
          <span className="text-xs text-white/60">Sunny</span>
        </div>

        {/* Settings Button */}
        <Button
          variant="ghost"
          size="icon"
          className="text-white/60 hover:text-white hover:bg-white/10 rounded-full transition-all duration-300 hover:scale-110 hover:rotate-90"
          onClick={() => setShowCustomize(true)}
        >
          <Settings2 className="h-5 w-5" />
        </Button>
      </div>

      {/* Main Content */}
      <div className="relative z-10 p-8 md:p-10 pt-16">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">

          {/* Left Content - User Info & Greeting */}
          <div className="flex-1 space-y-6">
            {/* Top Row - Date & Streak */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Date Pill */}
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-lg hover:bg-white/15 hover:scale-105 transition-all duration-300 cursor-pointer group/date">
                <Calendar className="h-4 w-4 text-white/80 group-hover/date:scale-110 transition-transform" />
                <span className="text-sm font-semibold text-white/90">
                  {format(new Date(), "EEEE, MMMM d")}
                </span>
              </div>
              <StreakBadge size="md" showLabel />
            </div>

            {/* Greeting Section */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => navigate("/profile")}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate("/profile");
                }
              }}
              className="cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent rounded-lg p-2 -m-2"
            >
              {/* Time Greeting with Emoji */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-3xl animate-bounce" style={{ animationDuration: '2s' }}>{greeting.emoji}</span>
                <span className="text-xl text-white/80 font-medium">{greeting.text},</span>
              </div>

              {/* User Name - Large & Bold with Text Gradient */}
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-white/80 tracking-tight mb-2 drop-shadow-2xl group-hover:scale-[1.02] transition-transform origin-left">
                {profile?.display_name || "User"}
              </h1>

              {/* Motivational Message with Icon */}
              <div className="flex items-center gap-2">
                <p className="text-lg text-white/70 font-medium">
                  {getMotivationalMessage()}
                </p>
                {productivityScore >= 75 && (
                  <span className="animate-pulse">✨</span>
                )}
              </div>
            </div>

            {/* Quick Action Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {/* Daily Focus Card */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  setFocusInput(dailyFocus);
                  setIsFocusDialogOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFocusInput(dailyFocus);
                    setIsFocusDialogOpen(true);
                  }
                }}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 hover:border-white/30 transition-all duration-300 cursor-pointer group/card shadow-lg hover:shadow-2xl active:scale-[0.98]"
              >
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shrink-0 group-hover/card:scale-110 group-hover/card:rotate-12 transition-all duration-300 shadow-lg shadow-orange-500/30">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/60 font-bold uppercase tracking-wider mb-0.5">Daily Focus</p>
                  <p className="text-white font-bold truncate group-hover/card:text-amber-100 transition-colors">{dailyFocus}</p>
                </div>
              </div>

              {/* Notifications Card */}
              <NotificationCenter
                trigger={
                  <div
                    role="button"
                    tabIndex={0}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 hover:border-white/30 transition-all duration-300 cursor-pointer group/card shadow-lg hover:shadow-2xl active:scale-[0.98]"
                  >
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center shrink-0 group-hover/card:scale-110 group-hover/card:rotate-12 transition-all duration-300 shadow-lg shadow-blue-500/30 relative">
                      <Bell className="h-6 w-6 text-white group-hover/card:animate-bounce" />
                      <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-rose-500 border-2 border-white/20 flex items-center justify-center animate-pulse">
                        <span className="text-[10px] font-bold text-white">3</span>
                      </span>
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-xs text-white/60 font-bold uppercase tracking-wider mb-0.5">Notifications</p>
                      <p className="text-white font-bold group-hover/card:text-blue-100 transition-colors">View Updates</p>
                    </div>
                  </div>
                }
              />
            </div>
          </div>

          {/* Right Content - User Avatar & Stats */}
          <div className="flex flex-col items-center gap-6">
            {/* User Avatar with Enhanced Glow */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => navigate("/profile")}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate("/profile");
                }
              }}
              className="relative cursor-pointer group/avatar focus-visible:outline-none"
            >
              {/* Multi-layer Glow Effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-violet-400 to-fuchsia-400 rounded-full blur-2xl opacity-50 group-hover/avatar:opacity-80 transition-opacity scale-110 animate-pulse" style={{ animationDuration: '3s' }} />
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400 to-blue-400 rounded-full blur-xl opacity-30 group-hover/avatar:opacity-60 transition-opacity scale-105 animate-pulse" style={{ animationDuration: '2s', animationDelay: '0.5s' }} />

              {/* Avatar Container with Ring */}
              <div className="relative h-28 w-28 rounded-full p-1 bg-gradient-to-br from-white/30 to-white/10 group-hover/avatar:scale-110 group-hover/avatar:rotate-6 transition-all duration-300 shadow-2xl">
                <div className="w-full h-full rounded-full overflow-hidden bg-white/20 backdrop-blur-sm border-2 border-white/30 ring-4 ring-white/10 group-hover/avatar:ring-white/20 transition-all">
                  <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.id || 'user'}`}
                    alt="User Avatar"
                    className="w-full h-full object-cover group-hover/avatar:scale-110 transition-transform duration-300"
                  />
                </div>
              </div>

              {/* Online Status with Ripple */}
              <div className="absolute bottom-1 right-1 z-20">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-400 rounded-full animate-ping opacity-75" />
                  <div className="relative bg-emerald-400 w-6 h-6 rounded-full border-4 border-purple-600 shadow-lg" />
                </div>
              </div>
            </div>

            {/* Enhanced Stats Grid */}
            <div className="grid grid-cols-2 gap-3 w-full max-w-[240px]">
              {/* Productivity Score - Interactive */}
              <div
                className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center hover:bg-white/15 hover:scale-105 hover:border-white/30 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl group/stat"
                title="Overall productivity score"
              >
                <div className="relative w-14 h-14 mx-auto mb-2">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                    <circle cx="28" cy="28" r="24" stroke="rgba(255,255,255,0.15)" strokeWidth="4" fill="none" />
                    <circle
                      cx="28" cy="28" r="24"
                      stroke="white"
                      strokeWidth="4"
                      fill="none"
                      strokeDasharray={`${productivityScore * 1.51} 151`}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out group-hover/stat:stroke-emerald-300"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-black text-white group-hover/stat:scale-110 transition-transform">{productivityScore}%</span>
                  </div>
                </div>
                <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider group-hover/stat:text-white/80 transition-colors">Score</p>
              </div>

              {/* Tasks Today */}
              <div
                className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center hover:bg-white/15 hover:scale-105 hover:border-white/30 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl group/stat"
                title={`${currentDayTasks.length} tasks due today`}
              >
                <div className="flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 group-hover/stat:scale-110 group-hover/stat:rotate-12 transition-all" />
                </div>
                <p className="text-2xl font-black text-white group-hover/stat:scale-110 transition-transform">{currentDayTasks.length}</p>
                <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider group-hover/stat:text-white/80 transition-colors">Today</p>
              </div>

              {/* Events Today */}
              <div
                className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center hover:bg-white/15 hover:scale-105 hover:border-white/30 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl group/stat"
                title={`${currentDayEvents.length} events scheduled today`}
              >
                <div className="flex items-center justify-center mb-2">
                  <Calendar className="w-6 h-6 text-amber-400 group-hover/stat:scale-110 group-hover/stat:rotate-12 transition-all" />
                </div>
                <p className="text-2xl font-black text-white group-hover/stat:scale-110 transition-transform">{currentDayEvents.length}</p>
                <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider group-hover/stat:text-white/80 transition-colors">Events</p>
              </div>

              {/* Weekly Progress */}
              <div
                className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center hover:bg-white/15 hover:scale-105 hover:border-white/30 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl group/stat"
                title={`${weeklyStats.completion}% of weekly tasks completed`}
              >
                <div className="flex items-center justify-center mb-2">
                  <TrendingUp className="w-6 h-6 text-violet-300 group-hover/stat:scale-110 group-hover/stat:rotate-12 transition-all" />
                </div>
                <p className="text-2xl font-black text-white group-hover/stat:scale-110 transition-transform">{weeklyStats.completion}%</p>
                <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider group-hover/stat:text-white/80 transition-colors">Weekly</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderGamification = () => <GamificationWidget />;

  const renderAds = () => <AdsCarousel />;

  const renderCalendarStrip = () => (
    <div className="mb-4">
      <WeekStrip selectedDate={selectedDate} onSelectDate={setSelectedDate} />
    </div>
  );

  const renderProgress = () => (
    <div className="flex items-center justify-between mt-4 mb-4 bg-card/50 p-4 rounded-3xl backdrop-blur-sm border border-border/50">
      <div>
        <h2 className="text-xl font-bold">Daily Progress</h2>
        <p className="text-sm text-muted-foreground">{weeklyStats.completed} / {weeklyStats.tasks} tasks completed</p>
      </div>
      <div className="h-16 w-16 relative">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="100%"
            outerRadius="100%"
            barSize={10}
            data={taskCompletionData}
            startAngle={90}
            endAngle={-270}
          >
            <PolarAngleAxis
              type="number"
              domain={[0, 100]}
              angleAxisId={0}
              tick={false}
            />
            <RadialBar
              background
              dataKey="value"
              cornerRadius={30}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-xs font-bold">{weeklyStats.completion}%</span>
        </div>
      </div>
    </div>
  );

  const renderTabs = () => (
    <Tabs defaultValue="daily" className="w-full">
      <TabsList className="w-full justify-between bg-transparent p-0 h-auto gap-2 mb-6">
        <TabsTrigger
          value="daily"
          className="rounded-full px-6 py-2 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground bg-secondary"
        >
          {t("daily")}
        </TabsTrigger>
        <TabsTrigger
          value="weekly"
          className="rounded-full px-6 py-2 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground bg-secondary"
        >
          {t("weekly")}
        </TabsTrigger>
        <TabsTrigger
          value="monthly"
          className="rounded-full px-6 py-2 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground bg-secondary"
        >
          {t("monthly")}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="daily" className="space-y-4 animate-slide-up">
        {/* Schedule Content */}
        <div className="mt-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">
              {isSameDay(selectedDate, today) ? "Today's Schedule" : format(selectedDate, "EEEE's Schedule")}
            </h2>
          </div>

          <div className="space-y-3">
            {currentDayEvents.length > 0 ? (
              currentDayEvents.map((event) => (
                <div
                  key={event.id}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleEditEvent(event);
                  }}
                  className="flex items-start gap-4 p-4 rounded-3xl bg-white/80 dark:bg-card/40 backdrop-blur-md border border-white/20 dark:border-white/5 shadow-sm hover:shadow-elegant transition-all duration-300 cursor-pointer group"
                >
                  <div className="flex flex-col items-center justify-center min-w-[4.5rem] py-2 px-3 rounded-2xl bg-secondary/50 dark:bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <span className="text-sm font-bold text-primary">
                      {format(new Date(event.start_time), "h:mm")}
                    </span>
                    <span className="text-[10px] font-medium text-muted-foreground uppercase mt-0.5">
                      {format(new Date(event.start_time), "a")}
                    </span>
                  </div>
                  <div className="flex-1 py-1">
                    <p className="text-base font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                      {event.title}
                    </p>
                    {event.description && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {event.description}
                      </p>
                    )}
                  </div>
                  <div
                    className="w-3 h-3 rounded-full mt-2 ring-2 ring-white dark:ring-card/10 shadow-sm"
                    style={{ backgroundColor: event.color }}
                  />
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-muted-foreground bg-secondary/20 rounded-3xl border-2 border-dashed border-border/50">
                <Clock className="w-10 h-10 mb-3 opacity-20" />
                <p className="font-medium">No events scheduled</p>
                <p className="text-sm opacity-60">Enjoy your free time!</p>
              </div>
            )}

            {currentDayTasks.length > 0 && (
              <>
                <h3 className="text-lg font-bold mt-8 mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                  Tasks for {format(selectedDate, "EEEE")}
                </h3>
                {currentDayTasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleEditTask(task);
                    }}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white/50 dark:bg-card/30 backdrop-blur-sm border border-border/50 hover:border-primary/50 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group"
                  >
                    <div className={cn(
                      "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300",
                      task.completed
                        ? "bg-primary border-primary scale-110"
                        : "border-muted-foreground/30 group-hover:border-primary/50"
                    )}>
                      {task.completed && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        "text-base font-medium truncate transition-all",
                        task.completed
                          ? "line-through text-muted-foreground decoration-primary/50"
                          : "text-foreground group-hover:text-primary"
                      )}>
                        {task.title}
                      </p>
                    </div>
                    <Badge className={cn("capitalize shadow-none", getPriorityColor(task.priority))}>
                      {task.priority}
                    </Badge>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );

  const renderWidget = (id: WidgetId) => {
    switch (id) {
      case 'hero': return renderHero();
      case 'gamification': return renderGamification();
      case 'ads': return renderAds();
      case 'calendar_strip': return renderCalendarStrip();
      case 'progress': return renderProgress();
      case 'tabs': return renderTabs();
      default: return null;
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom duration-700 pb-20">

      {layout.map((widget, index) => (
        widget.visible && (
          <div key={widget.id} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            {renderWidget(widget.id)}
          </div>
        )
      ))}

      <EditorDialog
        key={isEditorOpen ? (editingItem?.id || `new-${editorType}`) : 'closed'}
        open={isEditorOpen}
        onOpenChange={setIsEditorOpen}
        type={editorType}
        item={editingItem}
        defaultDate={selectedDate || new Date()}
        onSave={handleSave}
        onDelete={handleDelete}
      />

      {/* Customization Dialog */}
      <Dialog open={showCustomize} onOpenChange={setShowCustomize}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Customize Dashboard</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Toggle visibility and reorder widgets to suit your needs.</p>
            <div className="space-y-2">
              {layout.map((widget, index) => (
                <div key={widget.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled={index === 0}
                      onClick={() => moveWidget(index, 'up')}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled={index === layout.length - 1}
                      onClick={() => moveWidget(index, 'down')}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <span className="font-medium">{widget.label}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleWidget(widget.id)}
                    className={widget.visible ? "text-primary" : "text-muted-foreground"}
                  >
                    {widget.visible ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                  </Button>
                </div>
              ))}
            </div>
            <Button className="w-full" onClick={() => setShowCustomize(false)}>
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={isFocusDialogOpen} onOpenChange={setIsFocusDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Set Daily Focus</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              What is your main priority for today?
            </p>
            <input
              type="text"
              value={focusInput}
              onChange={(e) => setFocusInput(e.target.value)}
              className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="e.g., Deep Work, Health, Family..."
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSaveFocus();
              }}
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setIsFocusDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveFocus}>Set Focus</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
