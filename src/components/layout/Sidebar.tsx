import { NavLink } from "@/components/NavLink";
import { LayoutDashboard, Calendar, CheckSquare, BookOpen, Settings, PieChart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

export const Sidebar = () => {
  const { t } = useLanguage();

  const navItems = [
    { icon: LayoutDashboard, label: t("dashboard") || "Dashboard", path: "/" },
    { icon: BookOpen, label: t("dairy") || "Dairy", path: "/dairy" },
    { icon: Calendar, label: t("calendar") || "Calendar", path: "/calendar" },
    { icon: CheckSquare, label: t("tasks") || "Tasks", path: "/tasks" },
  ];

  return (
    <aside className="hidden md:flex fixed left-0 top-16 bottom-0 w-64 flex-col z-40 transition-all duration-300">
      {/* Glass Background */}
      <div className="absolute inset-0 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border-r border-white/20 dark:border-white/5" />

      <nav className="relative flex-1 p-4 space-y-2 overflow-y-auto">
        <div className="mb-6 px-4">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Menu</p>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className="group flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:text-foreground transition-all duration-300 relative overflow-hidden"
              activeClassName="text-indigo-600 dark:text-indigo-400 font-semibold bg-white/50 dark:bg-white/5 shadow-sm ring-1 ring-white/20"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <Icon className="h-5 w-5 transition-transform group-hover:scale-110 group-hover:text-indigo-500" />
              <span className="relative z-10">{item.label}</span>
              <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              </div>
            </NavLink>
          );
        })}

        <div className="mt-8 px-4">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Insights</p>
          {/* Placeholder for future features */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/5 to-violet-500/5 border border-indigo-500/10">
            <div className="flex items-center gap-2 mb-2">
              <PieChart className="w-4 h-4 text-indigo-500" />
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">Pro Tip</span>
            </div>
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              Complete your daily focus to maintain your streak!
            </p>
          </div>
        </div>
      </nav>
    </aside>
  );
};