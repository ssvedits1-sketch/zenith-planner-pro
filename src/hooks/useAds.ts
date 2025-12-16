import { useState, useEffect } from 'react';

export interface Ad {
    id: string;
    title: string;
    description: string;
    icon: string;
    color: string;
    badge: string;
    badge_color: string;
    cta: string;
    is_active: boolean;
    display_order: number;
    created_at: string;
    updated_at: string;
}

const STORAGE_KEY = 'zenith-ads';

// Default ads
const getDefaultAds = (): Ad[] => [
    {
        id: '1',
        title: '🚀 Go Pro',
        description: 'Unlock unlimited tasks, AI insights & advanced analytics',
        icon: 'Crown',
        color: 'from-violet-600 via-purple-600 to-fuchsia-600',
        badge: 'Premium',
        badge_color: 'bg-amber-400 text-amber-950',
        cta: 'Upgrade Now',
        is_active: true,
        display_order: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '2',
        title: '⚡ Boost Focus',
        description: 'Master productivity with daily personalized tips',
        icon: 'Zap',
        color: 'from-orange-500 via-rose-500 to-pink-600',
        badge: 'Free Tip',
        badge_color: 'bg-emerald-400 text-emerald-950',
        cta: 'Learn More',
        is_active: true,
        display_order: 2,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '3',
        title: '✨ New Features',
        description: 'Explore our redesigned Calendar & Planner views',
        icon: 'Star',
        color: 'from-cyan-500 via-blue-500 to-indigo-600',
        badge: 'Update',
        badge_color: 'bg-sky-300 text-sky-950',
        cta: 'Explore',
        is_active: true,
        display_order: 3,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '4',
        title: '🏆 Achievements',
        description: 'Track your progress and earn rewards',
        icon: 'Trophy',
        color: 'from-amber-500 via-yellow-500 to-orange-500',
        badge: 'New',
        badge_color: 'bg-rose-400 text-rose-950',
        cta: 'View Rewards',
        is_active: true,
        display_order: 4,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '5',
        title: '🎁 Special Offer',
        description: 'Get 50% off on annual Pro subscription',
        icon: 'Gift',
        color: 'from-emerald-500 via-teal-500 to-cyan-600',
        badge: 'Limited',
        badge_color: 'bg-yellow-400 text-yellow-950',
        cta: 'Claim Offer',
        is_active: true,
        display_order: 5,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
];

export const useAds = () => {
    const [ads, setAds] = useState<Ad[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load ads from localStorage
    const loadAds = () => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                setAds(JSON.parse(stored));
            } else {
                // Initialize with default ads
                const defaultAds = getDefaultAds();
                localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultAds));
                setAds(defaultAds);
            }
        } catch (error) {
            console.error('Error loading ads:', error);
            setAds(getDefaultAds());
        } finally {
            setIsLoading(false);
        }
    };

    // Save ads to localStorage
    const saveAds = (newAds: Ad[]) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newAds));
            setAds(newAds);
        } catch (error) {
            console.error('Error saving ads:', error);
        }
    };

    // Fetch active ads only
    const fetchAds = () => {
        loadAds();
    };

    // Fetch all ads (including inactive) for admin
    const fetchAllAds = () => {
        loadAds();
    };

    // Create ad
    const createAd = async (adData: Omit<Ad, 'id' | 'created_at' | 'updated_at'>) => {
        const newAd: Ad = {
            ...adData,
            id: Date.now().toString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };

        const updatedAds = [...ads, newAd];
        saveAds(updatedAds);
        return newAd;
    };

    // Update ad
    const updateAd = async (id: string, updates: Partial<Ad>) => {
        const updatedAds = ads.map(ad =>
            ad.id === id
                ? { ...ad, ...updates, updated_at: new Date().toISOString() }
                : ad
        );
        saveAds(updatedAds);
    };

    // Delete ad
    const deleteAd = async (id: string) => {
        const updatedAds = ads.filter(ad => ad.id !== id);
        saveAds(updatedAds);
    };

    // Toggle ad active status
    const toggleAdStatus = async (id: string, isActive: boolean) => {
        await updateAd(id, { is_active: isActive });
    };

    // Reorder ads
    const reorderAds = async (adId: string, newOrder: number) => {
        await updateAd(adId, { display_order: newOrder });
    };

    useEffect(() => {
        loadAds();
    }, []);

    return {
        ads: ads.filter(ad => ad.is_active).sort((a, b) => a.display_order - b.display_order),
        isLoading,
        error: null,
        fetchAds,
        fetchAllAds,
        createAd,
        updateAd,
        deleteAd,
        toggleAdStatus,
        reorderAds,
    };
};
