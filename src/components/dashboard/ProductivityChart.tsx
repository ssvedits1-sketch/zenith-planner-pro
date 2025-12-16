import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from "recharts";
import { TrendingUp, PieChart as PieChartIcon, BarChart3 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { subDays, format, startOfDay, endOfDay } from "date-fns";

interface Task {
  id: string;
  title: string;
  completed: boolean | null;
  due_date: string;
  priority: string | null;
  category: string | null;
  created_at: string;
  updated_at: string;
}

interface ProductivityChartProps {
  tasks: Task[];
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--success))', 'hsl(var(--warning))'];

export const ProductivityChart = ({ tasks }: ProductivityChartProps) => {
  const { t } = useLanguage();

  const last7DaysData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayStart = startOfDay(date);
      const dayEnd = endOfDay(date);

      const dayTasks = tasks.filter(task => {
        const taskDate = new Date(task.due_date);
        return taskDate >= dayStart && taskDate <= dayEnd;
      });

      const completed = dayTasks.filter(t => t.completed).length;
      const total = dayTasks.length;

      data.push({
        name: format(date, "EEE"),
        completed,
        total,
        rate: total > 0 ? Math.round((completed / total) * 100) : 0,
      });
    }
    return data;
  }, [tasks]);

  const categoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    tasks.forEach(task => {
      const cat = task.category || 'general';
      categories[cat] = (categories[cat] || 0) + 1;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [tasks]);

  const priorityData = useMemo(() => {
    const priorities: Record<string, { total: number; completed: number }> = {
      high: { total: 0, completed: 0 },
      medium: { total: 0, completed: 0 },
      low: { total: 0, completed: 0 },
    };

    tasks.forEach(task => {
      const p = task.priority || 'medium';
      if (priorities[p]) {
        priorities[p].total++;
        if (task.completed) priorities[p].completed++;
      }
    });

    return Object.entries(priorities).map(([name, data]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      total: data.total,
      completed: data.completed,
    }));
  }, [tasks]);

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {/* Completion Trend Chart */}
      <Card className="col-span-full lg:col-span-2 hover-lift">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            {t("taskCompletionTrend")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={last7DaysData}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="hsl(var(--primary))" 
                  fillOpacity={1} 
                  fill="url(#colorCompleted)" 
                  name={t("completed")}
                />
                <Area 
                  type="monotone" 
                  dataKey="total" 
                  stroke="hsl(var(--muted-foreground))" 
                  fillOpacity={0.3} 
                  fill="hsl(var(--muted))" 
                  name={t("totalTasks")}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Category Pie Chart */}
      <Card className="hover-lift">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChartIcon className="h-5 w-5 text-secondary" />
            {t("categoryBreakdown")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Priority Bar Chart */}
      <Card className="col-span-full lg:col-span-2 hover-lift">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-accent" />
            {t("priorityDistribution")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Bar dataKey="total" fill="hsl(var(--muted-foreground))" name={t("totalTasks")} radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" fill="hsl(var(--success))" name={t("completed")} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Stats Summary */}
      <Card className="hover-lift bg-gradient-card">
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">{t("analytics")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm">{t("totalTasks")}</span>
            <span className="text-2xl font-bold text-primary">{tasks.length}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">{t("completed")}</span>
            <span className="text-2xl font-bold text-success">{tasks.filter(t => t.completed).length}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">{t("completionRate")}</span>
            <span className="text-2xl font-bold text-secondary">
              {tasks.length > 0 ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0}%
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
