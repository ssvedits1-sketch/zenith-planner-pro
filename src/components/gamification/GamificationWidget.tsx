import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useGamification } from "@/hooks/useGamification";
import { Trophy, Star, Crown, Flame, Footprints } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export const GamificationWidget = () => {
    const { xp, level, xpForNextLevel, badges, unlockedBadges } = useGamification();

    const progress = (xp / xpForNextLevel) * 100;

    const getIcon = (iconName: string) => {
        switch (iconName) {
            case 'Flame': return <Flame className="h-4 w-4 text-orange-500" />;
            case 'Crown': return <Crown className="h-4 w-4 text-yellow-500" />;
            case 'Footprints': return <Footprints className="h-4 w-4 text-blue-500" />;
            default: return <Star className="h-4 w-4" />;
        }
    };

    return (
        <Card className="bg-gradient-to-br from-indigo-900 to-purple-900 border-none text-white shadow-xl hover-lift">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-lg">
                    <div className="flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-yellow-400" />
                        <span>Level {level}</span>
                    </div>
                    <span className="text-xs font-normal opacity-80">{Math.round(xp)} / {Math.round(xpForNextLevel)} XP</span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <Progress value={progress} className="h-3 bg-white/10" indicatorClassName="bg-gradient-to-r from-yellow-400 to-orange-500" />

                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/20">
                        {badges.map(badge => {
                            const isUnlocked = unlockedBadges.includes(badge.id);
                            return (
                                <TooltipProvider key={badge.id}>
                                    <Tooltip>
                                        <TooltipTrigger>
                                            <div className={`
                        p-2 rounded-full border border-white/10 transition-all duration-300
                        ${isUnlocked ? 'bg-white/20 scale-100 shadow-glow' : 'bg-black/20 opacity-40 grayscale scale-90'}
                      `}>
                                                {getIcon(badge.icon)}
                                            </div>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p className="font-bold">{badge.name}</p>
                                            <p className="text-xs">{badge.description}</p>
                                            {!isUnlocked && <p className="text-xs text-muted-foreground mt-1">Locked</p>}
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            );
                        })}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
