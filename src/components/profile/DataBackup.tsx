import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useTasks } from "@/hooks/useTasks";
import { useEvents } from "@/hooks/useEvents";
import { Download, Upload, FileJson, CheckCircle } from "lucide-react";
import { format } from "date-fns";

export const DataBackup = () => {
  const [importing, setImporting] = useState(false);
  const { toast } = useToast();
  const { tasks, createTask } = useTasks();
  const { events, createEvent } = useEvents();

  const handleExport = () => {
    const exportData = {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      tasks: tasks.map(({ id, user_id, created_at, updated_at, ...task }) => task),
      events: events.map(({ id, user_id, created_at, updated_at, ...event }) => event),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `zenith-backup-${format(new Date(), "yyyy-MM-dd")}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Export Successful",
      description: `Exported ${tasks.length} tasks and ${events.length} events.`,
    });
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!data.version || !data.tasks || !data.events) {
        throw new Error("Invalid backup file format");
      }

      let importedTasks = 0;
      let importedEvents = 0;

      // Import tasks
      for (const task of data.tasks) {
        await createTask({
          title: task.title,
          description: task.description || null,
          due_date: task.due_date,
          priority: task.priority || "medium",
          progress: task.progress || 0,
          completed: task.completed || false,
          category: task.category || "general",
          tags: task.tags || [],
          recurrence_type: task.recurrence_type || null,
          reminder_datetime: task.reminder_datetime || null,
        });
        importedTasks++;
      }

      // Import events
      for (const evt of data.events) {
        await createEvent({
          title: evt.title,
          description: evt.description || null,
          start_time: evt.start_time,
          end_time: evt.end_time,
          color: evt.color || "#9b87f5",
          is_recurring: evt.is_recurring || false,
          recurrence_type: evt.recurrence_type || null,
        });
        importedEvents++;
      }

      toast({
        title: "Import Successful",
        description: `Imported ${importedTasks} tasks and ${importedEvents} events.`,
      });
    } catch (error: any) {
      toast({
        title: "Import Failed",
        description: error.message || "Failed to parse backup file",
        variant: "destructive",
      });
    } finally {
      setImporting(false);
      event.target.value = "";
    }
  };

  return (
    <Card className="hover-lift animate-slide-up">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileJson className="h-5 w-5 text-primary" />
          Data Backup
        </CardTitle>
        <CardDescription>Export or import your tasks and events</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="h-4 w-4 text-primary" />
            <span className="font-medium">Current Data</span>
          </div>
          <p className="text-sm text-muted-foreground">
            {tasks.length} tasks • {events.length} events
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Button
            variant="outline"
            className="w-full gap-2"
            onClick={handleExport}
          >
            <Download className="h-4 w-4" />
            Export Backup
          </Button>

          <div className="relative">
            <Input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="absolute inset-0 opacity-0 cursor-pointer"
              disabled={importing}
            />
            <Button
              variant="outline"
              className="w-full gap-2"
              disabled={importing}
            >
              <Upload className="h-4 w-4" />
              {importing ? "Importing..." : "Import Backup"}
            </Button>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Backups include all tasks and events. Import will add new items without removing existing ones.
        </p>
      </CardContent>
    </Card>
  );
};
