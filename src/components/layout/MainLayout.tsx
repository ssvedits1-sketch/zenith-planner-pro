import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { BottomBar } from "./BottomBar";
import { ReactNode } from "react";

interface MainLayoutProps {
  children: ReactNode;
}

export const MainLayout = ({ children }: MainLayoutProps) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 relative overflow-hidden">
      {/* Global Background Gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/5 blur-[100px] animate-blob" />
        <div className="absolute top-[20%] right-[-10%] w-[30%] h-[30%] rounded-full bg-fuchsia-500/5 blur-[100px] animate-blob animation-delay-2000" />
        <div className="absolute bottom-[-10%] left-[20%] w-[30%] h-[30%] rounded-full bg-violet-500/5 blur-[100px] animate-blob animation-delay-4000" />
      </div>

      <div className="relative z-10">
        <TopBar />
        <Sidebar />
        <main className="pt-14 md:pt-16 md:pl-64 pb-20 md:pb-6 min-h-screen transition-all duration-300">
          <div className="container mx-auto p-4 md:p-6 max-w-7xl animate-fade-in">
            {children}
          </div>
        </main>
        <BottomBar />
      </div>
    </div>
  );
};
