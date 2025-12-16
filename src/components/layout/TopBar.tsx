import { ArrowLeft, Sun, Moon, Globe, User, LogOut, Languages, Bell, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useLanguage, languageNames, Language } from "@/contexts/LanguageContext";
import { useUserProfile } from "@/hooks/useUserProfile";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

const indianLanguages: Language[] = ["en", "hi", "ta", "te", "kn", "mr", "bn", "gu"];
const internationalLanguages: Language[] = ["es", "fr", "de", "zh", "ja", "ar"];

export const TopBar = () => {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [langSheetOpen, setLangSheetOpen] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { language, setLanguage, t } = useLanguage();
  const { profile } = useUserProfile();

  const routeTitles: Record<string, string> = {
    "/": t("dashboard"),
    "/planner": t("planner"),
    "/dairy": t("dairy"),
    "/calendar": t("calendar"),
    "/tasks": t("tasks"),
    "/profile": t("profile"),
  };

  useEffect(() => {
    if (profile?.display_name) {
      setDisplayName(profile.display_name);
    }

    // Load saved preferences
    const savedPrefs = localStorage.getItem('zenith-preferences');
    if (savedPrefs) {
      const prefs = JSON.parse(savedPrefs);
      if (prefs.darkMode) {
        setTheme('dark');
        document.documentElement.classList.add('dark');
      }
    }
  }, [profile]);

  const userInitials = displayName ? displayName.slice(0, 2).toUpperCase() : "US";

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.classList.toggle("dark");
    const savedPrefs = JSON.parse(localStorage.getItem('zenith-preferences') || '{}');
    savedPrefs.darkMode = newTheme === 'dark';
    localStorage.setItem('zenith-preferences', JSON.stringify(savedPrefs));
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Signed out",
      description: "You've been successfully signed out.",
    });
    navigate("/auth");
  };

  const handleLanguageSelect = (lang: Language) => {
    setLanguage(lang);
    setLangSheetOpen(false);
  };

  const showBackButton = location.pathname !== "/";
  const currentTitle = routeTitles[location.pathname] || "Zenith Planner";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      {/* Glass Background */}
      <div className="absolute inset-0 bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border-b border-white/20 dark:border-white/5 shadow-sm" />

      <div className="relative flex items-center justify-between h-14 px-3 md:h-16 md:px-6">
        {/* Left Section: Back Button & Title */}
        <div className="flex items-center gap-2 md:gap-4">
          {showBackButton && (
            <Button
              size="icon"
              variant="ghost"
              onClick={() => navigate("/")}
              className="h-8 w-8 md:h-10 md:w-10 rounded-full hover:bg-white/50 dark:hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
          )}
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => navigate("/")}>
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform duration-300">
              <span className="text-lg md:text-xl font-black text-white">Z</span>
            </div>
            <div className="hidden md:block">
              <h1 className="text-lg font-bold text-foreground tracking-tight group-hover:text-indigo-600 transition-colors">
                Zenith
              </h1>
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
                Smart Planner
              </p>
            </div>
          </div>
        </div>

        {/* Center Search (Desktop) */}
        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-indigo-500 transition-colors" />
            <Input
              placeholder="Search events, tasks..."
              className="pl-10 h-10 bg-slate-100/50 dark:bg-slate-800/50 border-transparent focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500/50 transition-all rounded-full"
            />
          </div>
        </div>

        {/* Right Section: Controls & Profile */}
        <div className="flex items-center gap-1 md:gap-2">
          {/* Mobile Language Sheet */}
          <Sheet open={langSheetOpen} onOpenChange={setLangSheetOpen}>
            <SheetTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="h-9 w-9 md:hidden rounded-full hover:bg-white/50"
              >
                <Languages className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-3xl pb-8 max-h-[70vh] bg-white/95 backdrop-blur-xl">
              <SheetHeader className="text-center mb-4">
                <SheetTitle className="text-xl flex items-center justify-center gap-2">
                  <Languages className="h-5 w-5" />
                  {t("selectLanguage") || "Select Language"}
                </SheetTitle>
              </SheetHeader>
              <ScrollArea className="h-[50vh]">
                <div className="space-y-4 px-2">
                  {/* Indian Languages */}
                  <div>
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2 px-2">
                      🇮🇳 {t("indianLanguages") || "Indian Languages"}
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {indianLanguages.map((lang) => (
                        <Button
                          key={lang}
                          variant={language === lang ? "default" : "outline"}
                          className={cn(
                            "h-12 justify-start gap-3 rounded-xl transition-all",
                            language === lang && "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/25"
                          )}
                          onClick={() => handleLanguageSelect(lang)}
                        >
                          <span className="text-lg">{languageNames[lang]}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                  {/* International Languages */}
                  <div>
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2 px-2">
                      🌍 {t("internationalLanguages") || "International Languages"}
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {internationalLanguages.map((lang) => (
                        <Button
                          key={lang}
                          variant={language === lang ? "default" : "outline"}
                          className={cn(
                            "h-12 justify-start gap-3 rounded-xl transition-all",
                            language === lang && "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/25"
                          )}
                          onClick={() => handleLanguageSelect(lang)}
                        >
                          <span className="text-lg">{languageNames[lang]}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </SheetContent>
          </Sheet>

          {/* Desktop Language Selector */}
          <Select value={language} onValueChange={(val) => setLanguage(val as Language)}>
            <SelectTrigger className="w-[130px] h-9 hidden md:flex rounded-full bg-slate-100/50 dark:bg-slate-800/50 border-transparent hover:bg-white/50 transition-all">
              <Globe className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-[300px] backdrop-blur-xl bg-white/90 dark:bg-slate-950/90 border-white/20">
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                🇮🇳 Indian Languages
              </div>
              {indianLanguages.map((lang) => (
                <SelectItem key={lang} value={lang}>{languageNames[lang]}</SelectItem>
              ))}
              <Separator className="my-1" />
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                🌍 International
              </div>
              {internationalLanguages.map((lang) => (
                <SelectItem key={lang} value={lang}>{languageNames[lang]}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Theme Toggle */}
          <Button
            size="icon"
            variant="ghost"
            onClick={toggleTheme}
            className="h-9 w-9 rounded-full hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
          >
            {theme === "light" ? (
              <Moon className="h-5 w-5 text-indigo-900" />
            ) : (
              <Sun className="h-5 w-5 text-amber-400" />
            )}
          </Button>

          {/* Notifications */}
          <Button
            size="icon"
            variant="ghost"
            className="h-9 w-9 rounded-full hover:bg-white/50 dark:hover:bg-white/10 transition-colors relative"
          >
            <Bell className="h-5 w-5 text-muted-foreground" />
            <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-red-500 border border-white dark:border-slate-900" />
          </Button>

          <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

          {/* Profile Menu */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-2 h-10 px-2 rounded-full hover:bg-white/50 dark:hover:bg-white/10 transition-all"
              >
                <Avatar className="h-8 w-8 ring-2 ring-white dark:ring-slate-800 shadow-sm">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.id || 'user'}`} />
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-violet-500 text-white text-xs">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:flex flex-col items-start leading-none gap-0.5">
                  <span className="text-sm font-semibold text-foreground">
                    {displayName || 'User'}
                  </span>
                  <span className="text-[10px] text-muted-foreground">Free Plan</span>
                </div>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 mt-2 mr-4 bg-white/90 dark:bg-slate-950/90 backdrop-blur-2xl border-white/20 shadow-2xl rounded-2xl p-2 animate-scale-in" align="end">
              <div className="p-2 flex items-center gap-3 mb-2">
                <Avatar className="h-10 w-10 ring-2 ring-indigo-100 dark:ring-indigo-900">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.id || 'user'}`} />
                  <AvatarFallback>{userInitials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{displayName || 'User'}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {profile?.display_name ? 'Personal Account' : 'Guest'}
                  </p>
                </div>
              </div>
              <div className="space-y-1">
                <Button
                  variant="ghost"
                  className="w-full justify-start rounded-xl h-9 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 transition-colors"
                  onClick={() => navigate("/profile")}
                >
                  <User className="h-4 w-4 mr-2" />
                  {t("profile")}
                </Button>
                <Separator className="my-1 bg-slate-100 dark:bg-slate-800" />
                <Button
                  variant="ghost"
                  className="w-full justify-start rounded-xl h-9 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  {t("logout")}
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
};