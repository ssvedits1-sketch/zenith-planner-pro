import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Plus,
    Edit,
    Trash2,
    Eye,
    EyeOff,
    ArrowUp,
    ArrowDown,
    Sparkles,
    Crown,
    Zap,
    Star,
    Trophy,
    Gift,
    Rocket,
    TrendingUp,
    Shield,
} from "lucide-react";
import { useAds, Ad } from "@/hooks/useAds";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const iconOptions = [
    { value: "Crown", label: "Crown", icon: Crown },
    { value: "Zap", label: "Zap", icon: Zap },
    { value: "Star", label: "Star", icon: Star },
    { value: "Trophy", label: "Trophy", icon: Trophy },
    { value: "Gift", label: "Gift", icon: Gift },
    { value: "Rocket", label: "Rocket", icon: Rocket },
    { value: "TrendingUp", label: "Trending Up", icon: TrendingUp },
    { value: "Sparkles", label: "Sparkles", icon: Sparkles },
    { value: "Shield", label: "Shield", icon: Shield },
];

const colorOptions = [
    { value: "from-violet-600 via-purple-600 to-fuchsia-600", label: "Purple Gradient" },
    { value: "from-orange-500 via-rose-500 to-pink-600", label: "Orange-Pink Gradient" },
    { value: "from-cyan-500 via-blue-500 to-indigo-600", label: "Blue Gradient" },
    { value: "from-amber-500 via-yellow-500 to-orange-500", label: "Yellow Gradient" },
    { value: "from-emerald-500 via-teal-500 to-cyan-600", label: "Green Gradient" },
    { value: "from-rose-500 via-pink-500 to-purple-600", label: "Pink Gradient" },
    { value: "from-indigo-500 via-purple-500 to-pink-600", label: "Indigo Gradient" },
];

const badgeColorOptions = [
    { value: "bg-amber-400 text-amber-950", label: "Amber" },
    { value: "bg-emerald-400 text-emerald-950", label: "Emerald" },
    { value: "bg-sky-300 text-sky-950", label: "Sky" },
    { value: "bg-rose-400 text-rose-950", label: "Rose" },
    { value: "bg-yellow-400 text-yellow-950", label: "Yellow" },
    { value: "bg-purple-400 text-purple-950", label: "Purple" },
    { value: "bg-cyan-400 text-cyan-950", label: "Cyan" },
];

const AdminAds = () => {
    const { ads, isLoading, fetchAllAds, createAd, updateAd, deleteAd, toggleAdStatus, reorderAds } = useAds();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingAd, setEditingAd] = useState<Ad | null>(null);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        icon: "Crown",
        color: "from-violet-600 via-purple-600 to-fuchsia-600",
        badge: "",
        badge_color: "bg-amber-400 text-amber-950",
        cta: "",
        is_active: true,
        display_order: ads.length + 1,
    });

    // Load all ads on mount
    useState(() => {
        fetchAllAds();
    });

    const handleOpenDialog = (ad?: Ad) => {
        if (ad) {
            setEditingAd(ad);
            setFormData({
                title: ad.title,
                description: ad.description,
                icon: ad.icon,
                color: ad.color,
                badge: ad.badge,
                badge_color: ad.badge_color,
                cta: ad.cta,
                is_active: ad.is_active,
                display_order: ad.display_order,
            });
        } else {
            setEditingAd(null);
            setFormData({
                title: "",
                description: "",
                icon: "Crown",
                color: "from-violet-600 via-purple-600 to-fuchsia-600",
                badge: "",
                badge_color: "bg-amber-400 text-amber-950",
                cta: "",
                is_active: true,
                display_order: ads.length + 1,
            });
        }
        setIsDialogOpen(true);
    };

    const handleSave = async () => {
        try {
            if (editingAd) {
                await updateAd(editingAd.id, formData);
                toast.success("Ad updated successfully!");
            } else {
                await createAd(formData);
                toast.success("Ad created successfully!");
            }
            setIsDialogOpen(false);
            fetchAllAds();
        } catch (error) {
            toast.error("Failed to save ad");
            console.error(error);
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this ad?")) {
            try {
                await deleteAd(id);
                toast.success("Ad deleted successfully!");
            } catch (error) {
                toast.error("Failed to delete ad");
            }
        }
    };

    const handleToggleStatus = async (id: string, currentStatus: boolean) => {
        try {
            await toggleAdStatus(id, !currentStatus);
            toast.success(`Ad ${!currentStatus ? 'activated' : 'deactivated'} successfully!`);
        } catch (error) {
            toast.error("Failed to update ad status");
        }
    };

    const handleReorder = async (adId: string, direction: 'up' | 'down') => {
        const adIndex = ads.findIndex(a => a.id === adId);
        if (adIndex === -1) return;

        if (direction === 'up' && adIndex === 0) return;
        if (direction === 'down' && adIndex === ads.length - 1) return;

        const targetIndex = direction === 'up' ? adIndex - 1 : adIndex + 1;

        try {
            await reorderAds(ads[adIndex].id, ads[targetIndex].display_order);
            await reorderAds(ads[targetIndex].id, ads[adIndex].display_order);
            toast.success("Ad reordered successfully!");
            fetchAllAds();
        } catch (error) {
            toast.error("Failed to reorder ad");
        }
    };

    const getIconComponent = (iconName: string) => {
        const option = iconOptions.find(opt => opt.value === iconName);
        return option ? option.icon : Crown;
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-20">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
                        Ads Management
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        Manage promotional content and featured items
                    </p>
                </div>
                <Button onClick={() => handleOpenDialog()} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create Ad
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-violet-500/10 to-purple-500/10 border-violet-200 dark:border-violet-800">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Ads</p>
                                <p className="text-3xl font-black text-slate-900 dark:text-white">{ads.length}</p>
                            </div>
                            <Sparkles className="h-10 w-10 text-violet-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-200 dark:border-emerald-800">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Ads</p>
                                <p className="text-3xl font-black text-slate-900 dark:text-white">
                                    {ads.filter(ad => ad.is_active).length}
                                </p>
                            </div>
                            <Eye className="h-10 w-10 text-emerald-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-rose-500/10 to-pink-500/10 border-rose-200 dark:border-rose-800">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Inactive Ads</p>
                                <p className="text-3xl font-black text-slate-900 dark:text-white">
                                    {ads.filter(ad => !ad.is_active).length}
                                </p>
                            </div>
                            <EyeOff className="h-10 w-10 text-rose-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Ads List */}
            <Card>
                <CardHeader>
                    <CardTitle>All Advertisements</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {ads.length === 0 ? (
                            <div className="text-center py-12 text-slate-500">
                                <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-20" />
                                <p className="font-medium">No ads yet</p>
                                <p className="text-sm">Create your first ad to get started</p>
                            </div>
                        ) : (
                            ads.map((ad, index) => {
                                const Icon = getIconComponent(ad.icon);
                                return (
                                    <div
                                        key={ad.id}
                                        className={cn(
                                            "flex items-center gap-4 p-4 rounded-2xl border transition-all",
                                            ad.is_active
                                                ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                                                : "bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 opacity-60"
                                        )}
                                    >
                                        {/* Preview */}
                                        <div className={cn(
                                            "h-16 w-16 rounded-xl bg-gradient-to-br flex items-center justify-center shrink-0",
                                            ad.color
                                        )}>
                                            <Icon className="h-8 w-8 text-white" />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-bold text-slate-900 dark:text-white truncate">
                                                    {ad.title}
                                                </h3>
                                                <Badge className={ad.badge_color}>{ad.badge}</Badge>
                                                {ad.is_active ? (
                                                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="bg-slate-50 text-slate-500 border-slate-200">
                                                        Inactive
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">
                                                {ad.description}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1">
                                                CTA: {ad.cta} • Order: {ad.display_order}
                                            </p>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleReorder(ad.id, 'up')}
                                                disabled={index === 0}
                                                className="h-8 w-8"
                                            >
                                                <ArrowUp className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleReorder(ad.id, 'down')}
                                                disabled={index === ads.length - 1}
                                                className="h-8 w-8"
                                            >
                                                <ArrowDown className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleToggleStatus(ad.id, ad.is_active)}
                                                className="h-8 w-8"
                                            >
                                                {ad.is_active ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleOpenDialog(ad)}
                                                className="h-8 w-8"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDelete(ad.id)}
                                                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Create/Edit Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editingAd ? "Edit Ad" : "Create New Ad"}</DialogTitle>
                        <DialogDescription>
                            {editingAd ? "Update the ad details below" : "Fill in the details to create a new promotional ad"}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        {/* Title */}
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input
                                id="title"
                                placeholder="e.g., 🚀 Go Pro"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                placeholder="Brief description of the ad"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={3}
                            />
                        </div>

                        {/* Icon */}
                        <div className="space-y-2">
                            <Label htmlFor="icon">Icon</Label>
                            <Select value={formData.icon} onValueChange={(value) => setFormData({ ...formData, icon: value })}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {iconOptions.map((option) => {
                                        const IconComp = option.icon;
                                        return (
                                            <SelectItem key={option.value} value={option.value}>
                                                <div className="flex items-center gap-2">
                                                    <IconComp className="h-4 w-4" />
                                                    {option.label}
                                                </div>
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Color Gradient */}
                        <div className="space-y-2">
                            <Label htmlFor="color">Background Gradient</Label>
                            <Select value={formData.color} onValueChange={(value) => setFormData({ ...formData, color: value })}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {colorOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            <div className="flex items-center gap-2">
                                                <div className={cn("h-4 w-8 rounded bg-gradient-to-r", option.value)} />
                                                {option.label}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Badge */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="badge">Badge Text</Label>
                                <Input
                                    id="badge"
                                    placeholder="e.g., Premium"
                                    value={formData.badge}
                                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="badge_color">Badge Color</Label>
                                <Select value={formData.badge_color} onValueChange={(value) => setFormData({ ...formData, badge_color: value })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {badgeColorOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                <div className="flex items-center gap-2">
                                                    <div className={cn("h-4 w-8 rounded", option.value)} />
                                                    {option.label}
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* CTA */}
                        <div className="space-y-2">
                            <Label htmlFor="cta">Call to Action</Label>
                            <Input
                                id="cta"
                                placeholder="e.g., Upgrade Now"
                                value={formData.cta}
                                onChange={(e) => setFormData({ ...formData, cta: e.target.value })}
                            />
                        </div>

                        {/* Display Order */}
                        <div className="space-y-2">
                            <Label htmlFor="display_order">Display Order</Label>
                            <Input
                                id="display_order"
                                type="number"
                                min="1"
                                value={formData.display_order}
                                onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) })}
                            />
                        </div>

                        {/* Active Status */}
                        <div className="flex items-center justify-between p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                            <div>
                                <Label htmlFor="is_active" className="text-base">Active Status</Label>
                                <p className="text-sm text-slate-500">Show this ad to users</p>
                            </div>
                            <Switch
                                id="is_active"
                                checked={formData.is_active}
                                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSave}>
                            {editingAd ? "Update Ad" : "Create Ad"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminAds;
