import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, Zap, Star, ArrowRight, Trophy, Rocket, Gift, TrendingUp, Crown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAds } from "@/hooks/useAds";

export const AdsCarousel = () => {
    const { ads: dbAds, isLoading } = useAds();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const ads = [
        {
            id: 1,
            title: "🚀 Go Pro",
            description: "Unlock unlimited tasks, AI insights & advanced analytics",
            icon: Crown,
            color: "from-violet-600 via-purple-600 to-fuchsia-600",
            badge: "Premium",
            badgeColor: "bg-amber-400 text-amber-950",
            cta: "Upgrade Now",
            features: ["Unlimited Tasks", "AI Insights", "Priority Support"]
        },
        {
            id: 2,
            title: "⚡ Boost Focus",
            description: "Master productivity with daily personalized tips",
            icon: Zap,
            color: "from-orange-500 via-rose-500 to-pink-600",
            badge: "Free Tip",
            badgeColor: "bg-emerald-400 text-emerald-950",
            cta: "Learn More",
            features: ["Daily Tips", "Focus Mode", "Productivity Hacks"]
        },
        {
            id: 3,
            title: "✨ New Features",
            description: "Explore our redesigned Calendar & Planner views",
            icon: Star,
            color: "from-cyan-500 via-blue-500 to-indigo-600",
            badge: "Update",
            badgeColor: "bg-sky-300 text-sky-950",
            cta: "Explore",
            features: ["Calendar View", "Smart Planner", "Quick Actions"]
        },
        {
            id: 4,
            title: "🏆 Achievements",
            description: "Track your progress and earn rewards",
            icon: Trophy,
            color: "from-amber-500 via-yellow-500 to-orange-500",
            badge: "New",
            badgeColor: "bg-rose-400 text-rose-950",
            cta: "View Rewards",
            features: ["Badges", "Streaks", "Leaderboard"]
        },
        {
            id: 5,
            title: "🎁 Special Offer",
            description: "Get 50% off on annual Pro subscription",
            icon: Gift,
            color: "from-emerald-500 via-teal-500 to-cyan-600",
            badge: "Limited",
            badgeColor: "bg-yellow-400 text-yellow-950",
            cta: "Claim Offer",
            features: ["50% Off", "Annual Plan", "Limited Time"]
        }
    ];

    // Auto-scroll functionality
    useEffect(() => {
        if (isPaused) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % ads.length);
        }, 5000); // Change slide every 5 seconds

        return () => clearInterval(interval);
    }, [isPaused, ads.length]);

    // Scroll to current index
    useEffect(() => {
        if (scrollContainerRef.current) {
            const cardWidth = 320; // 280px width + 16px gap
            scrollContainerRef.current.scrollTo({
                left: currentIndex * cardWidth,
                behavior: 'smooth'
            });
        }
    }, [currentIndex]);

    const handlePrevious = () => {
        setCurrentIndex((prev) => (prev - 1 + ads.length) % ads.length);
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev + 1) % ads.length);
    };

    return (
        <div
            className="relative w-full"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-primary" />
                        Featured
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Discover what's new</p>
                </div>

                {/* Navigation Controls */}
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handlePrevious}
                        className="h-8 w-8 rounded-full bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 backdrop-blur-sm"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleNext}
                        className="h-8 w-8 rounded-full bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 backdrop-blur-sm"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Carousel Container */}
            <div
                ref={scrollContainerRef}
                className="w-full overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide snap-x snap-mandatory scroll-smooth"
            >
                <div className="flex gap-4 w-max">
                    {ads.map((ad, index) => {
                        const Icon = ad.icon;
                        const isActive = index === currentIndex;

                        return (
                            <Card
                                key={ad.id}
                                className={cn(
                                    "w-[280px] md:w-[320px] h-[180px] border-none shrink-0 snap-center bg-gradient-to-br text-white shadow-xl relative overflow-hidden group cursor-pointer transition-all duration-500",
                                    ad.color,
                                    isActive ? "scale-105 shadow-2xl ring-4 ring-white/20" : "scale-100 hover:scale-[1.02]"
                                )}
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                {/* Animated Background Elements */}
                                <div className="absolute inset-0 overflow-hidden">
                                    {/* Gradient Orbs */}
                                    <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 group-hover:scale-110 transition-all duration-700" />
                                    <div className="absolute -left-8 -bottom-8 w-28 h-28 bg-black/10 rounded-full blur-2xl group-hover:scale-110 transition-all duration-700" />

                                    {/* Sparkles */}
                                    <div className="absolute top-4 right-12 w-1 h-1 bg-white/40 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
                                    <div className="absolute bottom-8 left-16 w-1.5 h-1.5 bg-white/30 rounded-full animate-ping" style={{ animationDuration: '3s', animationDelay: '1s' }} />

                                    {/* Grid Pattern */}
                                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px] opacity-50" />

                                    {/* Shimmer */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                                </div>

                                <CardContent className="p-6 h-full flex flex-col justify-between relative z-10">
                                    {/* Top Section */}
                                    <div className="flex justify-between items-start">
                                        <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-md group-hover:scale-110 group-hover:rotate-12 transition-all duration-300 shadow-lg">
                                            <Icon className="h-6 w-6 text-white" />
                                        </div>
                                        <Badge
                                            variant="secondary"
                                            className={cn(
                                                "border-none backdrop-blur-md font-bold px-3 py-1 shadow-lg",
                                                ad.badgeColor
                                            )}
                                        >
                                            {ad.badge}
                                        </Badge>
                                    </div>

                                    {/* Content */}
                                    <div className="space-y-2">
                                        <h3 className="font-black text-xl mb-1 drop-shadow-lg group-hover:scale-105 transition-transform origin-left">
                                            {ad.title}
                                        </h3>
                                        <p className="text-sm text-white/90 line-clamp-2 leading-relaxed">
                                            {ad.description}
                                        </p>
                                    </div>

                                    {/* CTA Button */}
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        className="w-full bg-white/20 hover:bg-white/30 text-white border-white/30 backdrop-blur-md font-bold shadow-lg group/btn transition-all duration-300"
                                    >
                                        <span>{ad.cta}</span>
                                        <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                                    </Button>
                                </CardContent>

                                {/* Active Indicator */}
                                {isActive && (
                                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/40 backdrop-blur-sm">
                                        <div className="h-full bg-white animate-[shimmer_5s_linear]" style={{ width: '100%' }} />
                                    </div>
                                )}
                            </Card>
                        );
                    })}
                </div>
            </div>

            {/* Progress Indicators */}
            <div className="flex items-center justify-center gap-2 mt-4">
                {ads.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentIndex(index)}
                        className={cn(
                            "h-2 rounded-full transition-all duration-300",
                            index === currentIndex
                                ? "w-8 bg-primary"
                                : "w-2 bg-slate-300 dark:bg-slate-600 hover:bg-slate-400 dark:hover:bg-slate-500"
                        )}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>
        </div>
    );
};
