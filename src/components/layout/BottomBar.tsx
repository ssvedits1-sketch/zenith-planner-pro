import { useState } from "react";
import { NavLink } from "@/components/NavLink";
import { LayoutDashboard, Calendar, CheckSquare, BookOpen, Plus, CalendarPlus, ListTodo } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { EditorDialog } from "@/components/dairy/EditorDialog";
import { useEvents } from "@/hooks/useEvents";
import { useTasks } from "@/hooks/useTasks";
import { useToast } from "@/hooks/use-toast";

export const BottomBar = () => {
  const { t } = useLanguage();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorType, setEditorType] = useState<"event" | "task">("task");
  const { createEvent } = useEvents();
  const { createTask } = useTasks();
  const { toast } = useToast();

  const navItems = [
    { icon: LayoutDashboard, label: t("dashboard"), path: "/" },
    { icon: BookOpen, label: t("dairy"), path: "/dairy" },
    { icon: Calendar, label: t("calendar"), path: "/calendar" },
    { icon: CheckSquare, label: t("tasks"), path: "/tasks" },
  ];

  const handleQuickAdd = (type: "event" | "task") => {
    setEditorType(type);
    setSheetOpen(false);
    setEditorOpen(true);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSave = async (data: any, type: "event" | "task") => {
    try {
      if (type === "event") {
        await createEvent({
          title: data.title,
          description: data.description || "",
          start_time: data.start_time.toISOString(),
          end_time: data.end_time.toISOString(),
          color: data.color,
          is_recurring: false,
          recurrence_type: null,
        });
        toast({
          title: t("eventCreated") || "Event created",
          description: data.title,
        });
      } else {
        await createTask({
          title: data.title,
          description: data.description || "",
          due_date: data.due_date.toISOString(),
          priority: data.priority,
          category: data.category || "general",
          tags: data.tags || [],
          recurrence_type: data.recurrence_type || null,
          reminder_datetime: data.reminder_datetime?.toISOString() || null,
          progress: 0,
          completed: false,
        });
        toast({
          title: t("taskCreated") || "Task created",
          description: data.title,
        });
      }
      setEditorOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create item",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-lg border-t border-border z-50 safe-area-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {/* Left nav items */}
          {navItems.slice(0, 2).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className="flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg text-muted-foreground transition-all duration-300 hover:scale-110 min-w-[56px]"
                activeClassName="text-primary bg-primary/10"
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </NavLink>
            );
          })}

          {/* Center spacer for plus button */}
          {/* Center Plus Button */}
          <div className="relative w-14 h-full flex items-center justify-center pointer-events-none">
            <button
              type="button"
              className="absolute -top-6 w-14 h-14 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 shadow-lg shadow-indigo-500/30 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 ring-4 ring-background z-[60] cursor-pointer pointer-events-auto hover:shadow-indigo-500/50"
              aria-label="Quick add"
              onClick={() => setSheetOpen(true)}
            >
              <Plus className="h-7 w-7 text-white" />
            </button>
          </div>

          {/* Right nav items */}
          {navItems.slice(2).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className="flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg text-muted-foreground transition-all duration-300 hover:scale-110 min-w-[56px]"
                activeClassName="text-primary bg-primary/10"
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Quick Add Drawer */}
      <Drawer open={sheetOpen} onOpenChange={setSheetOpen}>
        <DrawerContent className="bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-t border-white/20">
          <DrawerHeader className="text-center">
            <DrawerTitle className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-indigo-600">
              {t("quickAdd") || "Quick Create"}
            </DrawerTitle>
            <DrawerDescription>
              {t("whatWouldYouLikeToCreate") || "Select an item to add to your schedule"}
            </DrawerDescription>
          </DrawerHeader>
          <div className="grid grid-cols-2 gap-4 px-6 pb-10 pt-4">
            <Button
              variant="outline"
              className="h-32 flex-col gap-4 rounded-3xl border-2 border-transparent bg-slate-50 dark:bg-slate-900 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300 relative overflow-hidden group"
              onClick={() => handleQuickAdd("task")}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-600/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/20 group-hover:scale-110 transition-transform">
                <ListTodo className="h-7 w-7 text-white" />
              </div>
              <span className="font-bold text-slate-700 dark:text-slate-200">{t("newTask") || "New Task"}</span>
            </Button>
            <Button
              variant="outline"
              className="h-32 flex-col gap-4 rounded-3xl border-2 border-transparent bg-slate-50 dark:bg-slate-900 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300 relative overflow-hidden group"
              onClick={() => handleQuickAdd("event")}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
                <CalendarPlus className="h-7 w-7 text-white" />
              </div>
              <span className="font-bold text-slate-700 dark:text-slate-200">{t("newEvent") || "New Event"}</span>
            </Button>
          </div>
        </DrawerContent>
      </Drawer>

      {/* Editor Dialog */}
      <EditorDialog
        key={editorType}
        open={editorOpen}
        onOpenChange={setEditorOpen}
        type={editorType}
        onSave={handleSave}
        onDelete={() => { }} // Dummy delete handler for creation mode
      />
    </>
  );
};