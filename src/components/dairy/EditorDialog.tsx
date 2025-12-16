import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format, isSameDay, setHours, setMinutes, startOfDay, endOfDay } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { CalendarIcon, Trash2, Tag, X, Bell, Repeat, Clock, Palette, Briefcase, User, Heart, Banknote, GraduationCap, ShoppingBag, Plane, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Event } from "@/hooks/useEvents";
import { Task } from "@/hooks/useTasks";
import { VoiceInputButton } from "@/components/voice/VoiceInputButton";
import { CheckSquare } from "lucide-react";

const eventSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().max(500).optional(),
  start_time: z.date(),
  end_time: z.date(),
  color: z.string(),
  is_recurring: z.boolean().default(false),
  recurrence_type: z.enum(["daily", "weekly", "monthly", "yearly"]).nullable().optional(),
});

const taskSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().max(500).optional(),
  due_date: z.date(),
  priority: z.enum(["low", "medium", "high"]),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  recurrence_type: z.enum(["daily", "weekly", "monthly"]).nullable().optional(),
  reminder_datetime: z.date().nullable().optional(),
});

export type EventFormData = z.infer<typeof eventSchema>;
export type TaskFormData = z.infer<typeof taskSchema>;

interface EditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: "event" | "task";
  item?: Event | Task | null;
  defaultDate?: Date;
  onSave: (data: EventFormData | TaskFormData, type: "event" | "task") => void;
  onDelete?: (id: string, type: "event" | "task") => void;
}

const categories = [
  { value: "general", label: "General", icon: CheckSquare, color: "text-gray-500" },
  { value: "work", label: "Work", icon: Briefcase, color: "text-blue-500" },
  { value: "personal", label: "Personal", icon: User, color: "text-green-500" },
  { value: "health", label: "Health", icon: Heart, color: "text-red-500" },
  { value: "finance", label: "Finance", icon: Banknote, color: "text-yellow-500" },
  { value: "education", label: "Education", icon: GraduationCap, color: "text-purple-500" },
  { value: "shopping", label: "Shopping", icon: ShoppingBag, color: "text-pink-500" },
  { value: "travel", label: "Travel", icon: Plane, color: "text-cyan-500" },
];

const suggestedTags = ["urgent", "important", "meeting", "deadline", "review", "follow-up", "idea", "routine"];

const colors = [
  { value: "#9b87f5", label: "Purple" },
  { value: "#f59e0b", label: "Orange" },
  { value: "#3b82f6", label: "Blue" },
  { value: "#10b981", label: "Green" },
  { value: "#ef4444", label: "Red" },
  { value: "#8b5cf6", label: "Violet" },
  { value: "#ec4899", label: "Pink" },
  { value: "#14b8a6", label: "Teal" },
];

export const EditorDialog = ({
  open,
  onOpenChange,
  type: initialType,
  item,
  defaultDate = new Date(),
  onSave,
  onDelete,
}: EditorDialogProps) => {
  const [type, setType] = React.useState<"event" | "task">(initialType);
  const [tags, setTags] = React.useState<string[]>([]);
  const [newTag, setNewTag] = React.useState("");
  const [isAllDay, setIsAllDay] = React.useState(false);
  const [includeTime, setIncludeTime] = React.useState(true);

  const eventForm = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      description: "",
      start_time: defaultDate,
      end_time: new Date(defaultDate.getTime() + 60 * 60 * 1000),
      color: "#9b87f5",
      is_recurring: false,
      recurrence_type: null,
    },
  });

  const taskForm = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      due_date: endOfDay(new Date(defaultDate)), // Default to end of day if no processing
      priority: "medium",
      category: "general",
      tags: [],
      recurrence_type: null,
      reminder_datetime: null,
    },
  });

  React.useEffect(() => {
    if (!open) return;

    if (item) {
      if ("start_time" in item) {
        setType("event");
        const eventItem = item as any;
        const start = new Date(eventItem.start_time);
        const end = new Date(eventItem.end_time);

        const allDay = start.getHours() === 0 && start.getMinutes() === 0 &&
          (end.getHours() === 23 && end.getMinutes() === 59);
        setIsAllDay(allDay);

        eventForm.reset({
          title: item.title,
          description: item.description || "",
          start_time: start,
          end_time: end,
          color: item.color,
          is_recurring: eventItem.is_recurring || false,
          recurrence_type: eventItem.recurrence_type || null,
        });
      } else {
        setType("task");
        const taskItem = item as Task;
        setTags(taskItem.tags || []);

        // Check if task has specific time (not 23:59 or 00:00)
        // Simplified check: assume if regular user picks a time it's "Included"
        const dueDate = new Date(item.due_date);
        // Logic: if 23:59:59 it might be "End of day" (no time). 
        // But for editing simplicity, let's just default to true unless we strictly track it. 
        // For now, always true on edit to be safe, or check strictly.
        setIncludeTime(true);

        taskForm.reset({
          title: item.title,
          description: item.description || "",
          due_date: dueDate,
          priority: item.priority,
          category: taskItem.category || "general",
          tags: taskItem.tags || [],
          recurrence_type: taskItem.recurrence_type || null,
          reminder_datetime: taskItem.reminder_datetime ? new Date(taskItem.reminder_datetime) : null,
        });
      }
    } else {
      setType(initialType);
      setTags([]);
      setIsAllDay(false);

      // Default task handling
      setIncludeTime(false); // Default to "No specific time" for new tasks usually better? Or True?
      // Let's default to FALSE (Date only) for tasks as it's cleaner, unless user overrides.
      const defaultTaskDate = endOfDay(defaultDate);

      if (!eventForm.formState.isDirty) {
        eventForm.reset({
          title: "",
          description: "",
          start_time: defaultDate,
          end_time: new Date(defaultDate.getTime() + 60 * 60 * 1000),
          color: "#9b87f5",
          is_recurring: false,
          recurrence_type: null,
        });
      }
      if (!taskForm.formState.isDirty) {
        taskForm.reset({
          title: "",
          description: "",
          due_date: defaultTaskDate,
          priority: "medium",
          category: "general",
          tags: [],
          recurrence_type: null,
          reminder_datetime: null,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, item]);

  const addTag = (tag: string) => {
    const trimmedTag = tag.trim().toLowerCase();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      const newTags = [...tags, trimmedTag];
      setTags(newTags);
      taskForm.setValue("tags", newTags);
    }
    setNewTag("");
  };

  const removeTag = (tagToRemove: string) => {
    const newTags = tags.filter(t => t !== tagToRemove);
    setTags(newTags);
    taskForm.setValue("tags", newTags);
  };

  const handleVoiceInput = (text: string, formType: "event" | "task") => {
    if (formType === "event") {
      const currentDesc = eventForm.getValues("description") || "";
      eventForm.setValue("description", currentDesc + (currentDesc ? " " : "") + text);
    } else {
      const currentDesc = taskForm.getValues("description") || "";
      taskForm.setValue("description", currentDesc + (currentDesc ? " " : "") + text);
    }
  };

  const handleAllDayChange = (checked: boolean) => {
    setIsAllDay(checked);
    const currentStart = eventForm.getValues("start_time");
    if (checked) {
      eventForm.setValue("start_time", startOfDay(currentStart));
      eventForm.setValue("end_time", endOfDay(currentStart));
    } else {
      const now = new Date();
      eventForm.setValue("start_time", setMinutes(setHours(currentStart, now.getHours()), now.getMinutes()));
      eventForm.setValue("end_time", setMinutes(setHours(currentStart, now.getHours() + 1), now.getMinutes()));
    }
  };

  const handleIncludeTimeChange = (checked: boolean) => {
    setIncludeTime(checked);
    const currentDue = taskForm.getValues("due_date");
    if (!checked) {
      // Set to end of day
      taskForm.setValue("due_date", endOfDay(currentDue));
    } else {
      // Set to current time or next hour
      const now = new Date();
      taskForm.setValue("due_date", setMinutes(setHours(currentDue, now.getHours() + 1), 0));
    }
  };

  const onEventSubmit = (data: EventFormData) => {
    onSave(data, "event");
    eventForm.reset();
    onOpenChange(false);
  };

  const onTaskSubmit = (data: TaskFormData) => {
    const taskData = { ...data, tags };
    onSave(taskData, "task");
    taskForm.reset();
    setTags([]);
    onOpenChange(false);
  };

  const handleDelete = () => {
    if (item && onDelete) {
      onDelete(item.id, type);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] flex flex-col overflow-hidden bg-white/95 dark:bg-slate-950/95 backdrop-blur-3xl border-white/20 shadow-2xl p-0 gap-0 rounded-2xl">
        <DialogHeader className="p-6 pb-4 shrink-0">
          {!item && (
            <Tabs value={type} onValueChange={(v) => setType(v as "event" | "task")} className="w-full mb-4">
              <TabsList className="grid w-full grid-cols-2 bg-slate-100/50 dark:bg-slate-900/50 p-1">
                <TabsTrigger value="event" className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm rounded-md transition-all">Event</TabsTrigger>
                <TabsTrigger value="task" className="data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm rounded-md transition-all">Task</TabsTrigger>
              </TabsList>
            </Tabs>
          )}
          <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-2">
            {item ? "Edit" : "New"} {type === "event" ? "Event" : "Task"}
            {!item && <Badge variant="secondary" className="ml-auto text-xs font-normal bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">Quick Add</Badge>}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground/80">
            {type === "event" ? "Schedule a new event in your calendar." : "Add a new task to your list."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 pb-4">{/* Scrollable content area */}
          {type === "event" ? (
            <Form {...eventForm}>
              <form onSubmit={eventForm.handleSubmit(onEventSubmit)} className="space-y-5">
                <FormField
                  control={eventForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="What's happening?"
                          {...field}
                          className="text-lg font-medium border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 focus:bg-white dark:focus:bg-slate-950 transition-all h-12"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex items-center justify-between pb-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="all-day"
                      checked={isAllDay}
                      onCheckedChange={handleAllDayChange}
                    />
                    <FormLabel htmlFor="all-day" className="cursor-pointer font-medium">All Day</FormLabel>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={eventForm.control}
                    name="start_time"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Starts</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 h-10 hover:bg-white dark:hover:bg-slate-900",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? format(field.value, isAllDay ? "MMM d" : "MMM d, HH:mm") : "Pick start"}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={(date) => {
                                if (date) {
                                  const current = field.value || new Date();
                                  if (isAllDay) {
                                    field.onChange(startOfDay(date));
                                  } else {
                                    date.setHours(current.getHours(), current.getMinutes());
                                    field.onChange(date);
                                  }
                                }
                              }}
                              initialFocus
                              className="p-3 pointer-events-auto"
                            />
                            {!isAllDay && (
                              <div className="p-3 border-t bg-slate-50 dark:bg-slate-900/50">
                                <Input
                                  type="time"
                                  value={format(field.value, "HH:mm")}
                                  onChange={(e) => {
                                    const [hours, minutes] = e.target.value.split(":");
                                    const newDate = new Date(field.value);
                                    newDate.setHours(parseInt(hours), parseInt(minutes));
                                    field.onChange(newDate);
                                  }}
                                  className="bg-white dark:bg-slate-950"
                                />
                              </div>
                            )}
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={eventForm.control}
                    name="end_time"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Ends</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 h-10 hover:bg-white dark:hover:bg-slate-900",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? format(field.value, isAllDay ? "MMM d" : "MMM d, HH:mm") : "Pick end"}
                                <Clock className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={(date) => {
                                if (date) {
                                  const current = field.value || new Date();
                                  if (isAllDay) {
                                    field.onChange(endOfDay(date));
                                  } else {
                                    date.setHours(current.getHours(), current.getMinutes());
                                    field.onChange(date);
                                  }
                                }
                              }}
                              initialFocus
                              className="p-3 pointer-events-auto"
                            />
                            {!isAllDay && (
                              <div className="p-3 border-t bg-slate-50 dark:bg-slate-900/50">
                                <Input
                                  type="time"
                                  value={format(field.value, "HH:mm")}
                                  onChange={(e) => {
                                    const [hours, minutes] = e.target.value.split(":");
                                    const newDate = new Date(field.value);
                                    newDate.setHours(parseInt(hours), parseInt(minutes));
                                    field.onChange(newDate);
                                  }}
                                  className="bg-white dark:bg-slate-950"
                                />
                              </div>
                            )}
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={eventForm.control}
                    name="recurrence_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground tracking-wider">
                          <Repeat className="h-3 w-3" /> Recurrence
                        </FormLabel>
                        <Select
                          onValueChange={(value) => {
                            field.onChange(value === "none" ? null : value);
                            eventForm.setValue("is_recurring", value !== "none");
                          }}
                          value={field.value || "none"}
                        >
                          <FormControl>
                            <SelectTrigger className="h-10 border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                              <SelectValue placeholder="No recurrence" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="none">No recurrence</SelectItem>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="yearly">Yearly</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={eventForm.control}
                    name="color"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold uppercase text-muted-foreground tracking-wider flex items-center gap-2">
                          <Palette className="w-3 h-3" /> Color
                        </FormLabel>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {colors.map((color) => (
                            <div
                              key={color.value}
                              className={cn(
                                "w-6 h-6 rounded-full cursor-pointer transition-transform hover:scale-110 ring-2 ring-offset-2 dark:ring-offset-slate-950",
                                field.value === color.value ? "ring-indigo-500 scale-110" : "ring-transparent"
                              )}
                              style={{ backgroundColor: color.value }}
                              onClick={() => field.onChange(color.value)}
                              title={color.label}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={eventForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center justify-between text-xs font-bold uppercase text-muted-foreground tracking-wider">
                        Description
                        <VoiceInputButton
                          onTranscript={(text) => handleVoiceInput(text, "event")}
                          size="sm"
                          className="h-6 w-6"
                        />
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Add details, location, or notes..."
                          {...field}
                          className="min-h-[100px] bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 resize-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>
          ) : (
            <Form {...taskForm}>
              <form onSubmit={taskForm.handleSubmit(onTaskSubmit)} className="space-y-4">
                <FormField
                  control={taskForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="I need to..."
                          {...field}
                          className="text-lg font-medium border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 focus:bg-white dark:focus:bg-slate-950 transition-all h-12"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex items-center justify-between pb-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="include-time"
                      checked={includeTime}
                      onCheckedChange={handleIncludeTimeChange}
                    />
                    <FormLabel htmlFor="include-time" className="cursor-pointer font-medium">Include Time</FormLabel>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={taskForm.control}
                    name="due_date"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Due Date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 h-10 hover:bg-white dark:hover:bg-slate-900",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? format(field.value, includeTime ? "MMM d, HH:mm" : "MMM d") : "Set deadline"}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={(date) => {
                                if (date) {
                                  if (!includeTime) {
                                    field.onChange(endOfDay(date));
                                  } else {
                                    const current = field.value || new Date();
                                    date.setHours(current.getHours(), current.getMinutes());
                                    field.onChange(date);
                                  }
                                }
                              }}
                              initialFocus
                              className="p-3 pointer-events-auto"
                            />
                            {includeTime && (
                              <div className="p-3 border-t bg-slate-50 dark:bg-slate-900/50">
                                <Input
                                  type="time"
                                  value={format(field.value, "HH:mm")}
                                  onChange={(e) => {
                                    const [hours, minutes] = e.target.value.split(":");
                                    const newDate = new Date(field.value);
                                    newDate.setHours(parseInt(hours), parseInt(minutes));
                                    field.onChange(newDate);
                                  }}
                                  className="bg-white dark:bg-slate-950"
                                />
                              </div>
                            )}
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={taskForm.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 h-10">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat.value} value={cat.value}>
                                <div className="flex items-center gap-2">
                                  <cat.icon className={cn("w-4 h-4", cat.color)} />
                                  {cat.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={taskForm.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-bold uppercase text-muted-foreground tracking-wider flex items-center gap-2">
                        <AlertCircle className="w-3 h-3" /> Priority
                      </FormLabel>
                      <div className="flex gap-2">
                        {["low", "medium", "high"].map((p) => (
                          <div
                            key={p}
                            className={cn(
                              "flex-1 py-2 px-3 rounded-lg border-2 cursor-pointer transition-all text-center text-sm font-semibold capitalize",
                              field.value === p
                                ? p === "high" ? "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                                  : p === "medium" ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400"
                                    : "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400"
                                : "border-transparent bg-slate-100 dark:bg-slate-800 text-muted-foreground hover:bg-slate-200 dark:hover:bg-slate-700"
                            )}
                            onClick={() => field.onChange(p)}
                          >
                            {p}
                          </div>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Tags Section */}
                <div className="space-y-3 p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <FormLabel className="text-xs font-bold uppercase text-muted-foreground tracking-wider flex items-center gap-2 m-0">
                      <Tag className="h-3 w-3" /> Tags
                    </FormLabel>
                    <span className="text-[10px] text-muted-foreground">{tags.length} selected</span>
                  </div>

                  <div className="flex gap-2">
                    <Input
                      placeholder="Add tag..."
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addTag(newTag);
                        }
                      }}
                      className="flex-1 h-9 bg-white dark:bg-slate-950"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addTag(newTag)}
                      className="h-9"
                    >
                      Add
                    </Button>
                  </div>

                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="flex items-center gap-1 cursor-pointer hover:bg-destructive/20 pl-2 pr-1 py-1"
                          onClick={() => removeTag(tag)}
                        >
                          {tag}
                          <X className="h-3 w-3" />
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1">
                    {suggestedTags.filter(t => !tags.includes(t)).slice(0, 5).map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-[10px] border-dashed"
                        onClick={() => addTag(tag)}
                      >
                        + {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={taskForm.control}
                    name="recurrence_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground tracking-wider">
                          <Repeat className="h-3 w-3" /> Recurrence
                        </FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(value === "none" ? null : value)}
                          value={field.value || "none"}
                        >
                          <FormControl>
                            <SelectTrigger className="h-9 text-sm bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800">
                              <SelectValue placeholder="No recurrence" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="none">No recurrence</SelectItem>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                            <SelectItem value="monthly">Monthly</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={taskForm.control}
                    name="reminder_datetime"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground tracking-wider">
                          <Bell className="h-3 w-3" /> Reminder
                        </FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal h-9 text-sm bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? format(field.value, "MMM d, HH:mm") : "Set reminder"}
                                <Bell className="ml-auto h-3 w-3 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value || undefined}
                              onSelect={(date) => {
                                if (date) {
                                  const newDate = new Date(date);
                                  if (field.value) {
                                    newDate.setHours(field.value.getHours(), field.value.getMinutes());
                                  }
                                  field.onChange(newDate);
                                }
                              }}
                              initialFocus
                              className="p-3 pointer-events-auto"
                            />
                            <div className="p-3 border-t flex gap-2">
                              <Input
                                type="time"
                                value={field.value ? format(field.value, "HH:mm") : "09:00"}
                                onChange={(e) => {
                                  const [hours, minutes] = e.target.value.split(":");
                                  const newDate = field.value ? new Date(field.value) : new Date();
                                  newDate.setHours(parseInt(hours), parseInt(minutes));
                                  field.onChange(newDate);
                                }}
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => field.onChange(null)}
                              >
                                Clear
                              </Button>
                            </div>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={taskForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center justify-between text-xs font-bold uppercase text-muted-foreground tracking-wider">
                        Description
                        <VoiceInputButton
                          onTranscript={(text) => handleVoiceInput(text, "task")}
                          size="sm"
                          className="h-6 w-6"
                        />
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Add details..."
                          {...field}
                          className="min-h-[100px] bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 resize-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>
          )}
        </div>

        {/* Fixed Footer with Action Buttons */}
        <div className="shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm p-6 pt-4">
          <div className="flex items-center justify-between gap-3">
            {item && onDelete && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                size="sm"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            )}
            <div className="flex-1" />
            <Button
              onClick={() => {
                if (type === "event") {
                  eventForm.handleSubmit(onEventSubmit)();
                } else {
                  taskForm.handleSubmit(onTaskSubmit)();
                }
              }}
              className={cn(
                "bg-gradient-to-r text-white shadow-lg min-w-[140px]",
                type === "event"
                  ? "from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-indigo-500/25"
                  : "from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 shadow-fuchsia-500/25"
              )}
            >
              {item ? "Update" : "Create"} {type === "event" ? "Event" : "Task"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
