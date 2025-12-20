
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { LottieAnimation } from "@/components/animations/LottieAnimation";
import { PinInput } from "@/components/security/PinInput";
import { useNotifications } from "@/hooks/useNotifications";
import { DataBackup } from "@/components/profile/DataBackup";
import { useUserProfile } from "@/hooks/useUserProfile";
import {
    User,
    Shield,
    Fingerprint,
    Key,
    Globe,
    Bell,
    Moon,
    Camera,
    Save,
    Lock,
    Calendar,
    Phone,
    UserCircle,
    Edit,
    LogOut
} from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { differenceInYears } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const Profile = () => {
    const { profile, loading: profileLoading, updateProfile, setPin, verifyPin } = useUserProfile();
    const [displayName, setDisplayName] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");
    const [gender, setGender] = useState("");
    const [phone, setPhone] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Preferences (local state for now, assuming these might move to DB later or stay local)
    const [language, setLanguage] = useState("en");
    const [biometricEnabled, setBiometricEnabled] = useState(false);
    const [pinEnabled, setPinEnabled] = useState(false);
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [darkMode, setDarkMode] = useState(false);

    const [showPinDialog, setShowPinDialog] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);

    const { toast } = useToast();
    const { requestPermission } = useNotifications();
    const navigate = useNavigate();

    const age = dateOfBirth ? differenceInYears(new Date(), new Date(dateOfBirth)) : null;

    useEffect(() => {
        if (profile) {
            setDisplayName(profile.display_name || "");
            setDateOfBirth(profile.date_of_birth || "");
            setGender(profile.gender || "");
            setPhone(profile.phone || "");
            setPinEnabled(!!profile.pin_hash);
            setBiometricEnabled(profile.biometric_enabled || false);
        }
    }, [profile]);

    useEffect(() => {
        // Load preferences from local storage as they might not be in DB yet
        const prefs = localStorage.getItem('zenith-preferences');
        if (prefs) {
            const data = JSON.parse(prefs);
            setLanguage(data.language || 'en');
            // If DB has values, they override. If not, maybe use local? 
            // For now, let's Stick to DB for Auth stuff, Local for UI fit.
            setNotificationsEnabled(data.notifications !== false);
            setDarkMode(data.darkMode || false);
        }
    }, []);

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!displayName.trim()) {
            newErrors.displayName = "Name is required";
        } else if (displayName.length < 2) {
            newErrors.displayName = "Name must be at least 2 characters";
        }

        if (phone && !/^\+?[1-9]\d{9,14}$/.test(phone.replace(/\s/g, ""))) {
            newErrors.phone = "Invalid phone number format (e.g. +91 9876543210)";
        }

        if (dateOfBirth) {
            const birthDate = new Date(dateOfBirth);
            if (birthDate > new Date()) {
                newErrors.dateOfBirth = "Date of birth cannot be in the future";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSaveProfile = async () => {
        if (!validate()) return;
        setLoading(true);
        try {
            await updateProfile({
                display_name: displayName,
                date_of_birth: dateOfBirth || null,
                gender: gender || null,
                phone: phone || null,
                biometric_enabled: biometricEnabled
            });

            // Save preferences
            localStorage.setItem('zenith-preferences', JSON.stringify({
                language,
                notifications: notificationsEnabled,
                darkMode,
            }));

            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 2000);
            setIsEditing(false);
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleBiometricToggle = async (enabled: boolean) => {
        if (enabled && 'credentials' in navigator) {
            try {
                const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
                if (available) {
                    setBiometricEnabled(true);
                    updateProfile({ biometric_enabled: true }); // save to DB
                    toast({
                        title: "Biometric Enabled",
                        description: "You can now use fingerprint or face recognition.",
                    });
                } else {
                    toast({
                        title: "Not Supported",
                        description: "Biometric authentication is not available on this device.",
                        variant: "destructive",
                    });
                }
            } catch {
                toast({
                    title: "Error",
                    description: "Failed to enable biometric authentication.",
                    variant: "destructive",
                });
            }
        } else {
            setBiometricEnabled(false);
            updateProfile({ biometric_enabled: false });
        }
    };

    const handlePinToggle = (enabled: boolean) => {
        if (enabled) {
            setShowPinDialog(true);
        } else {
            setPin(""); // Clear pin in DB
            setPinEnabled(false);
            toast({
                title: "PIN Disabled",
                description: "PIN authentication has been removed.",
            });
        }
    };

    const handlePinSet = async (pin: string) => {
        await setPin(pin);
        setPinEnabled(true);
        setShowPinDialog(false);
        toast({
            title: "PIN Set",
            description: "Your PIN has been configured successfully.",
        });
    };

    const handleNotificationToggle = async (enabled: boolean) => {
        if (enabled) {
            const granted = await requestPermission();
            setNotificationsEnabled(granted);
        } else {
            setNotificationsEnabled(false);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate("/auth");
    };

    const languages = [
        { value: "en", label: "English" },
        { value: "hi", label: "हिन्दी (Hindi)" },
        { value: "ta", label: "தமிழ் (Tamil)" },
        { value: "te", label: "తెలుగు (Telugu)" },
        { value: "kn", label: "ಕನ್ನಡ (Kannada)" },
        { value: "ml", label: "മലയാളം (Malayalam)" },
        { value: "mr", label: "मराठी (Marathi)" },
    ];

    if (profileLoading) {
        return <div className="p-8 text-center">Loading Profile...</div>;
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto animate-fade-in pb-20">
            {showSuccess && (
                <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
                    <LottieAnimation type="success" className="w-48 h-48" />
                </div>
            )}

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black text-foreground mb-2 tracking-tight">Profile</h1>
                    <p className="text-muted-foreground">Manage your account and preferences</p>
                </div>
                <Button variant="destructive" size="sm" onClick={handleLogout} className="gap-2 shadow-lg shadow-red-500/20">
                    <LogOut className="h-4 w-4" />
                    Logout
                </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Personal Information Card */}
                <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-2xl border-white/20 dark:border-white/5 shadow-xl hover:shadow-2xl transition-all duration-300">
                    <CardHeader className="border-b border-white/10">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="flex items-center gap-2 text-xl font-bold">
                                    <div className="p-2 rounded-xl bg-indigo-500/10">
                                        <User className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                                    </div>
                                    Personal Info
                                </CardTitle>
                            </div>
                            {/* Edit/Save/Cancel Buttons */}
                            <div className="flex items-center gap-2">
                                {isEditing ? (
                                    <>
                                        <Button
                                            size="sm"
                                            onClick={handleSaveProfile}
                                            disabled={loading}
                                            className="h-8 px-3 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
                                        >
                                            <Save className="h-3 w-3 mr-1" />
                                            Save
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => setIsEditing(false)}
                                            className="h-8 px-2 text-xs hover:bg-white/20 after:hidden"
                                        >
                                            Cancel
                                        </Button>
                                    </>
                                ) : (
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => setIsEditing(true)}
                                        className="h-8 px-2 text-xs hover:bg-white/20 hover:text-indigo-600"
                                    >
                                        <Edit className="h-3 w-3 mr-1" />
                                        Edit
                                    </Button>
                                )}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6 pt-6">
                        <div className="flex items-center gap-4">
                            <div className="relative group">
                                <Avatar className="h-20 w-20 ring-4 ring-white/50 dark:ring-white/10 shadow-xl">
                                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.id || 'user'}`} />
                                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-violet-600 text-white text-xl font-bold">
                                        {displayName?.slice(0, 2).toUpperCase() || 'ZP'}
                                    </AvatarFallback>
                                </Avatar>
                                <button className="absolute bottom-0 right-0 p-2 bg-indigo-600 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-lg transform translate-x-1 translate-y-1">
                                    <Camera className="h-3 w-3" />
                                </button>
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <p className="font-bold text-xl">{displayName || 'User'}</p>
                                </div>
                                {age !== null && (
                                    <p className="text-sm text-muted-foreground">{age} years old</p>
                                )}
                                <Badge variant="secondary" className="mt-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-none">
                                    Personal Plan
                                </Badge>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="displayName" className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground tracking-wider">
                                    <UserCircle className="h-3 w-3" />
                                    User Name
                                </Label>
                                <Input
                                    id="displayName"
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    placeholder="Your User Name"
                                    disabled={!isEditing}
                                    className={cn(
                                        "bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 transition-all focus:bg-white dark:focus:bg-slate-950",
                                        !isEditing && "opacity-70 cursor-not-allowed bg-transparent border-transparent px-0 font-medium text-lg",
                                        errors.displayName && "border-red-500 focus:ring-red-500"
                                    )}
                                />
                                {errors.displayName && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.displayName}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="dob" className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground tracking-wider">
                                    <Calendar className="h-3 w-3" />
                                    Date of Birth
                                </Label>
                                <Input
                                    id="dob"
                                    type="date"
                                    value={dateOfBirth}
                                    onChange={(e) => setDateOfBirth(e.target.value)}
                                    disabled={!isEditing}
                                    className={cn(
                                        "bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 transition-all focus:bg-white dark:focus:bg-slate-950",
                                        !isEditing && "opacity-70 cursor-not-allowed bg-transparent border-transparent px-0 font-medium",
                                        errors.dateOfBirth && "border-red-500 focus:ring-red-500"
                                    )}
                                />
                                {errors.dateOfBirth && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.dateOfBirth}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="gender" className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Gender</Label>
                                <Select value={gender} onValueChange={setGender} disabled={!isEditing}>
                                    <SelectTrigger className={cn(
                                        "bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800",
                                        !isEditing && "opacity-70 cursor-not-allowed bg-transparent border-transparent px-0 font-medium"
                                    )}>
                                        <SelectValue placeholder="Select gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="male">Male</SelectItem>
                                        <SelectItem value="female">Female</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                        <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="phone" className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground tracking-wider">
                                    <Phone className="h-3 w-3" />
                                    Phone Number
                                </Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+91 XXXXX XXXXX"
                                    disabled={!isEditing}
                                    className={cn(
                                        "bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 transition-all focus:bg-white dark:focus:bg-slate-950",
                                        !isEditing && "opacity-70 cursor-not-allowed bg-transparent border-transparent px-0 font-medium",
                                        errors.phone && "border-red-500 focus:ring-red-500"
                                    )}
                                />
                                {errors.phone && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.phone}</p>}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Security Card */}
                <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-2xl border-white/20 dark:border-white/5 shadow-xl hover:shadow-2xl transition-all duration-300">
                    <CardHeader className="border-b border-white/10">
                        <CardTitle className="flex items-center gap-2 text-xl font-bold">
                            <div className="p-2 rounded-xl bg-rose-500/10">
                                <Shield className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                            </div>
                            Security
                        </CardTitle>
                        <CardDescription>Configure authentication methods</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6 pt-6">
                        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-orange-100 dark:bg-orange-900/20">
                                    <Key className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm">PIN Authentication</p>
                                    <p className="text-xs text-muted-foreground">4-digit secure PIN</p>
                                </div>
                            </div>
                            <Switch
                                checked={pinEnabled}
                                onCheckedChange={handlePinToggle}
                            />
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-900/20">
                                    <Fingerprint className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm">Biometric Login</p>
                                    <p className="text-xs text-muted-foreground">Fingerprint/Face ID</p>
                                </div>
                            </div>
                            <Switch
                                checked={biometricEnabled}
                                onCheckedChange={handleBiometricToggle}
                            />
                        </div>

                        <Separator className="bg-slate-200 dark:bg-slate-800" />

                        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/20">
                                    <Lock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm">Change PIN</p>
                                </div>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowPinDialog(true)}
                                disabled={!pinEnabled}
                                className="bg-white/50 border-slate-200"
                            >
                                Change
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Preferences Card */}
                <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-2xl border-white/20 dark:border-white/5 shadow-xl hover:shadow-2xl transition-all duration-300">
                    <CardHeader className="border-b border-white/10">
                        <CardTitle className="flex items-center gap-2 text-xl font-bold">
                            <div className="p-2 rounded-xl bg-fuchsia-500/10">
                                <Globe className="h-5 w-5 text-fuchsia-600 dark:text-fuchsia-400" />
                            </div>
                            Preferences
                        </CardTitle>
                        <CardDescription>Customize your experience</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6 pt-6">
                        <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Language</Label>
                            <Select value={language} onValueChange={setLanguage}>
                                <SelectTrigger className="bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="en">English (US)</SelectItem>
                                    <SelectItem value="es">Español</SelectItem>
                                    <SelectItem value="fr">Français</SelectItem>
                                    <SelectItem value="de">Deutsch</SelectItem>
                                    <SelectItem value="ja">日本語</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/20">
                                    <Bell className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm">Push Notifications</p>
                                </div>
                            </div>
                            <Switch
                                checked={notificationsEnabled}
                                onCheckedChange={handleNotificationToggle}
                            />
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-slate-200 dark:bg-slate-700">
                                    <Moon className="h-5 w-5 text-slate-700 dark:text-slate-300" />
                                </div>
                                <div className="space-y-0.5">
                                    <p className="font-bold text-sm">Dark Mode</p>
                                </div>
                            </div>
                            <Switch
                                checked={darkMode}
                                onCheckedChange={(checked) => {
                                    setDarkMode(checked);
                                    document.documentElement.classList.toggle('dark', checked);
                                    const current = localStorage.getItem('zenith-preferences');
                                    const prefs = current ? JSON.parse(current) : {};
                                    localStorage.setItem('zenith-preferences', JSON.stringify({ ...prefs, darkMode: checked }));
                                }}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Data Backup Card */}
                <DataBackup />
            </div>

            {/* PIN Dialog */}
            <Dialog open={showPinDialog} onOpenChange={setShowPinDialog}>
                <DialogContent className="sm:max-w-md bg-white/95 dark:bg-slate-950/95 backdrop-blur-3xl border-white/20">
                    <DialogHeader>
                        <DialogTitle>Set Your PIN</DialogTitle>
                        <DialogDescription>
                            Create a 4-digit PIN for quick authentication
                        </DialogDescription>
                    </DialogHeader>
                    <PinInput onComplete={handlePinSet} />
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Profile;
