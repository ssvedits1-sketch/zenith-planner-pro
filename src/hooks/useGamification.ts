import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export interface Badge {
    id: string;
    name: string;
    description: string;
    icon: string; // lucide icon name
    unlockedAt?: string;
}

const BADGES: Badge[] = [
    { id: 'first_step', name: 'First Step', description: 'Complete your first task', icon: 'Footprints' },
    { id: 'on_fire', name: 'On Fire', description: 'Reach a 3-day streak', icon: 'Flame' },
    { id: 'master_planner', name: 'Master Planner', description: 'Complete 100 tasks', icon: 'Crown' },
];

export const useGamification = () => {
    const [xp, setXp] = useState(0);
    const [level, setLevel] = useState(1);
    const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);

    // Load state
    useEffect(() => {
        const saved = localStorage.getItem('zenith_gamification');
        if (saved) {
            const data = JSON.parse(saved);
            setXp(data.xp || 0);
            setLevel(data.level || 1);
            setUnlockedBadges(data.unlockedBadges || []);
        }
    }, []);

    // Save state
    useEffect(() => {
        localStorage.setItem('zenith_gamification', JSON.stringify({ xp, level, unlockedBadges }));
    }, [xp, level, unlockedBadges]);

    const xpForNextLevel = level * 100 * 1.5; // Simple curve

    const addXp = (amount: number) => {
        setXp(prev => {
            const newXp = prev + amount;
            if (newXp >= xpForNextLevel) {
                // Level Up!
                setLevel(l => l + 1);
                toast.success(`Level Up! You are now level ${level + 1}! 🌟`);
                return newXp - xpForNextLevel; // Rollover (or keep total, logic depends)
                // Actually typically XP is total. Let's keep XP as total current level progress or absolute?
                // Let's make XP cumulative but reset for bar display? Easier to just keep total if we want Leaderboards later.
                // For simplicity: XP is "current level xp".
            }
            return newXp;
        });
        toast.success(`+${amount} XP`);
    };

    const unlockBadge = (badgeId: string) => {
        if (!unlockedBadges.includes(badgeId)) {
            setUnlockedBadges(prev => [...prev, badgeId]);
            const badge = BADGES.find(b => b.id === badgeId);
            toast.success(`Badge Unlocked: ${badge?.name}! 🏆`);
        }
    };

    return {
        xp,
        level,
        xpForNextLevel,
        badges: BADGES,
        unlockedBadges,
        addXp,
        unlockBadge
    };
};
