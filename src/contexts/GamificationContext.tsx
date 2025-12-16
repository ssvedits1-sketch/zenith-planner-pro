import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';

export interface Badge {
    id: string;
    name: string;
    description: string;
    icon: string;
    unlockedAt?: string;
}

const BADGES: Badge[] = [
    { id: 'first_step', name: 'First Step', description: 'Complete your first task', icon: 'Footprints' },
    { id: 'on_fire', name: 'On Fire', description: 'Reach a 3-day streak', icon: 'Flame' },
    { id: 'master_planner', name: 'Master Planner', description: 'Complete 100 tasks', icon: 'Crown' },
    { id: 'early_bird', name: 'Early Bird', description: 'Complete a task before 9 AM', icon: 'Sun' },
    { id: 'night_owl', name: 'Night Owl', description: 'Complete a task after 10 PM', icon: 'Moon' },
];

interface GamificationContextType {
    xp: number;
    level: number;
    xpForNextLevel: number;
    badges: Badge[];
    unlockedBadges: string[];
    addXp: (amount: number) => void;
    unlockBadge: (badgeId: string) => void;
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

export const GamificationProvider = ({ children }: { children: React.ReactNode }) => {
    const [xp, setXp] = useState(0);
    const [level, setLevel] = useState(1);
    const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);

    // Load state on mount
    useEffect(() => {
        const saved = localStorage.getItem('zenith_gamification');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                setXp(data.xp || 0);
                setLevel(data.level || 1);
                setUnlockedBadges(data.unlockedBadges || []);
            } catch (e) {
                console.error("Failed to parse gamification data", e);
            }
        }
    }, []);

    // Save state on change
    useEffect(() => {
        localStorage.setItem('zenith_gamification', JSON.stringify({ xp, level, unlockedBadges }));
    }, [xp, level, unlockedBadges]);

    const xpForNextLevel = level * 100 * 1.5;

    const addXp = (amount: number) => {
        setXp(prev => {
            let newXp = prev + amount;
            // Check for level up
            // Note: allow multiple level ups if huge XP gain
            let currentLevel = level;
            let currentXpCap = currentLevel * 100 * 1.5;

            if (newXp >= currentXpCap) {
                setLevel(l => l + 1);
                toast.success(`Level Up! You are now level ${level + 1}! 🌟`, {
                    duration: 5000,
                });
                newXp = newXp - currentXpCap;
            }
            return newXp;
        });
        // toast.success(`+${amount} XP`); // Use a smaller toast or custom UI for this event later
    };

    const unlockBadge = (badgeId: string) => {
        if (!unlockedBadges.includes(badgeId)) {
            setUnlockedBadges(prev => [...prev, badgeId]);
            const badge = BADGES.find(b => b.id === badgeId);
            toast.success(`Badge Unlocked: ${badge?.name}! 🏆`);
        }
    };

    return (
        <GamificationContext.Provider value={{ xp, level, xpForNextLevel, badges: BADGES, unlockedBadges, addXp, unlockBadge }}>
            {children}
        </GamificationContext.Provider>
    );
};

export const useGamification = () => {
    const context = useContext(GamificationContext);
    if (context === undefined) {
        throw new Error('useGamification must be used within a GamificationProvider');
    }
    return context;
};
