import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Bell, Check, Info } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState } from "react";

interface NotificationCenterProps {
    trigger?: React.ReactNode;
}

export const NotificationCenter = ({ trigger }: NotificationCenterProps) => {
    const { requestPermission } = useNotifications();
    const [isOpen, setIsOpen] = useState(false);
    const [hasPermission, setHasPermission] = useState(
        "Notification" in window && Notification.permission === "granted"
    );

    const handleEnableNotifications = async () => {
        const granted = await requestPermission();
        if (granted) {
            setHasPermission(true);
        }
    };

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                {trigger || (
                    <Button variant="ghost" size="icon" className="relative">
                        <Bell className="h-5 w-5" />
                    </Button>
                )}
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
                <div className="flex items-center justify-between px-4 py-3 border-b border-border/10 bg-muted/50">
                    <h4 className="font-semibold text-sm">Notifications</h4>
                    {hasPermission && (
                        <span className="text-[10px] bg-green-500/10 text-green-600 px-2 py-0.5 rounded-full border border-green-500/20 flex items-center gap-1">
                            <Check className="w-3 h-3" /> Enabled
                        </span>
                    )}
                </div>

                <ScrollArea className="h-[300px]">
                    <div className="flex flex-col p-2 gap-2">
                        {/* System Welcome Message */}
                        <div className="flex gap-3 p-3 rounded-lg bg-indigo-50/50 dark:bg-indigo-900/20 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors border border-indigo-100/50 dark:border-indigo-500/20">
                            <div className="mt-1 h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center shrink-0">
                                <Info className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div>
                                <h5 className="text-sm font-medium text-foreground">Welcome to Zenith</h5>
                                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                    Your smart planner is ready. Check back here for reminders and updates.
                                </p>
                                <span className="text-[10px] text-muted-foreground/60 mt-2 block">Just now</span>
                            </div>
                        </div>

                        {/* Permission Request CTA */}
                        {!hasPermission && "Notification" in window && (
                            <div className="flex flex-col gap-3 p-4 rounded-lg bg-orange-50/50 dark:bg-orange-900/20 border border-orange-100/50 dark:border-orange-500/20 text-center">
                                <div className="mx-auto h-10 w-10 rounded-full bg-orange-100 dark:bg-orange-500/20 flex items-center justify-center">
                                    <Bell className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                                </div>
                                <div>
                                    <h5 className="text-sm font-medium text-foreground">Enable Notifications</h5>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Get timely reminders for your tasks and scheduled events.
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    onClick={handleEnableNotifications}
                                    className="w-full bg-orange-500 hover:bg-orange-600 text-white shadow-sm shadow-orange-500/20"
                                >
                                    Turn On
                                </Button>
                            </div>
                        )}

                        {hasPermission && (
                            <div className="p-8 text-center text-muted-foreground/50">
                                <p className="text-xs">No new notifications</p>
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </PopoverContent>
        </Popover>
    );
};
