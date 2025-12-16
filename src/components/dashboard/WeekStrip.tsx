import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { addDays, format, isSameDay, startOfWeek, isSameWeek } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { useState, useEffect, useRef } from "react";

interface WeekStripProps {
    selectedDate: Date;
    onSelectDate: (date: Date) => void;
}

export const WeekStrip = ({ selectedDate, onSelectDate }: WeekStripProps) => {
    // Use Monday as start of week for better productivity consistency
    const [weekStart, setWeekStart] = useState(startOfWeek(selectedDate, { weekStartsOn: 1 }));
    const containerRef = useRef<HTMLDivElement>(null);

    // Sync weekStart when selectedDate changes significantly (e.g. from calendar picker)
    useEffect(() => {
        if (!isSameWeek(selectedDate, weekStart, { weekStartsOn: 1 })) {
            setWeekStart(startOfWeek(selectedDate, { weekStartsOn: 1 }));
        }
    }, [selectedDate]);

    // Keyboard Navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") {
                const newDate = addDays(selectedDate, -1);
                onSelectDate(newDate);
                // Haptic feedback
                if (navigator.vibrate) navigator.vibrate(10);
            } else if (e.key === "ArrowRight") {
                const newDate = addDays(selectedDate, 1);
                onSelectDate(newDate);
                // Haptic feedback
                if (navigator.vibrate) navigator.vibrate(10);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedDate, onSelectDate]);

    const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

    const handlePrevWeek = () => setWeekStart(addDays(weekStart, -7));
    const handleNextWeek = () => setWeekStart(addDays(weekStart, 7));

    const handleDateClick = (date: Date) => {
        onSelectDate(date);
        if (navigator.vibrate) navigator.vibrate(10);
    };

    const jumpToToday = () => {
        const today = new Date();
        onSelectDate(today);
        setWeekStart(startOfWeek(today, { weekStartsOn: 1 }));
        if (navigator.vibrate) navigator.vibrate(20);
    };

    const isTodaySelected = isSameDay(selectedDate, new Date());

    return (
        <div className="relative group">
            {/* Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-cyan-500/10 rounded-3xl blur-xl transition-opacity opacity-50 group-hover:opacity-100" />

            <div className="relative flex flex-col gap-2 p-3 bg-white/70 dark:bg-black/40 backdrop-blur-xl rounded-3xl border border-white/20 dark:border-white/10 shadow-lg"
                ref={containerRef}>

                {/* Header Row with Navigation and Tools */}
                <div className="flex items-center justify-between px-2 mb-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handlePrevWeek}
                        className="h-8 w-8 shrink-0 hover:bg-white/50 dark:hover:bg-white/10 rounded-full transition-all duration-300 hover:scale-110"
                    >
                        <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                    </Button>

                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-muted-foreground">
                            {format(weekStart, "MMM yyyy")}
                        </span>
                        {!isTodaySelected && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={jumpToToday}
                                className="h-6 px-2 text-[10px] gap-1 rounded-full bg-primary/10 border-primary/20 text-primary hover:bg-primary/20"
                            >
                                <CalendarIcon className="h-3 w-3" />
                                Today
                            </Button>
                        )}
                    </div>

                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleNextWeek}
                        className="h-8 w-8 shrink-0 hover:bg-white/50 dark:hover:bg-white/10 rounded-full transition-all duration-300 hover:scale-110"
                    >
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </Button>
                </div>

                {/* Days Row */}
                <div className="flex flex-1 justify-between gap-1 overflow-x-auto scrollbar-none px-1">
                    {weekDays.map((date) => {
                        const isSelected = isSameDay(date, selectedDate);
                        const isToday = isSameDay(date, new Date());

                        return (
                            <button
                                key={date.toISOString()}
                                onClick={() => handleDateClick(date)}
                                className={cn(
                                    "relative flex flex-col items-center justify-center min-w-[3.5rem] py-3 px-1 rounded-2xl transition-all duration-500 ease-out group/btn outline-none focus-visible:ring-2 focus-visible:ring-primary",
                                    isSelected
                                        ? "shadow-lg shadow-violet-500/25 scale-105"
                                        : "hover:bg-white/50 dark:hover:bg-white/5 hover:scale-105"
                                )}
                            >
                                {/* Background Gradient for Selected State */}
                                {isSelected && (
                                    <div className="absolute inset-0 bg-gradient-to-b from-violet-500 to-fuchsia-600 rounded-2xl -z-10 animate-in fade-in zoom-in-95 duration-300" />
                                )}

                                {/* Today Indicator (Dot) when NOT selected */}
                                {isToday && !isSelected && (
                                    <div className="absolute -top-1 w-1.5 h-1.5 rounded-full bg-violet-500 ring-4 ring-violet-500/20" />
                                )}

                                <span className={cn(
                                    "text-[10px] font-bold uppercase tracking-wider mb-1 transition-colors duration-300",
                                    isSelected ? "text-white/90" : "text-muted-foreground group-hover/btn:text-foreground"
                                )}>
                                    {format(date, "EEE")}
                                </span>
                                <span className={cn(
                                    "text-lg font-bold transition-colors duration-300",
                                    isSelected ? "text-white" : "text-foreground"
                                )}>
                                    {format(date, "d")}
                                </span>

                                {/* Selected Indicator (Dot) */}
                                {isSelected && (
                                    <span className="w-1 h-1 rounded-full mt-1.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
