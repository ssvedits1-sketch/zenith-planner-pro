import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface UserProfile {
    id: string;
    user_id: string;
    display_name: string | null;
    date_of_birth: string | null;
    gender: string | null;
    phone: string | null;
    pin_hash: string | null;
    biometric_enabled: boolean;
    created_at: string;
    updated_at: string;
}

interface UserContextType {
    profile: UserProfile | null;
    loading: boolean;
    refreshProfile: () => Promise<void>;
    updateProfile: (updates: Partial<UserProfile>) => Promise<any>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const PROFILE_STORAGE_KEY = 'zenith-user-profile';

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
    const [profile, setProfile] = useState<UserProfile | null>(() => {
        try {
            const cached = localStorage.getItem(PROFILE_STORAGE_KEY);
            return cached ? JSON.parse(cached) : null;
        } catch (e) {
            console.error("Failed to parse cached profile", e);
            return null;
        }
    });

    // If we have a profile in cache, we are not "loading" in the blocking sense
    const [loading, setLoading] = useState(!profile);
    const { toast } = useToast();

    const fetchProfile = async () => {
        try {
            // Only set loading true if we don't have data to show implies a "hard" load
            // But we generally want background refresh if data exists.
            if (!profile) {
                setLoading(true);
            }

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setProfile(null);
                localStorage.removeItem(PROFILE_STORAGE_KEY);
                return;
            }

            const { data, error } = await supabase
                .from("user_profiles")
                .select("*")
                .eq("user_id", user.id)
                .maybeSingle();

            if (error) throw error;

            if (data) {
                const userProfile = data as UserProfile;
                setProfile(userProfile);
                localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(userProfile));
            } else {
                // DB has no profile. Check if we have one in local storage.
                const cached = localStorage.getItem(PROFILE_STORAGE_KEY);
                if (cached) {
                    const cachedProfile = JSON.parse(cached);

                    // IF we have a cached profile but for a DIFFERENT UID, migrate it!
                    if (cachedProfile.user_id !== user.id) {
                        console.log("Migrating device profile to new identity...");
                        const migratedProfile = {
                            ...cachedProfile,
                            user_id: user.id,
                            updated_at: new Date().toISOString()
                        };
                        setProfile(migratedProfile);
                        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(migratedProfile));

                        // Sync to DB
                        supabase.from("user_profiles").upsert([migratedProfile]).then(({ error }) => {
                            if (error) console.error("Identity migration failed:", error);
                        });
                    } else {
                        // Use cached profile directly
                        setProfile(cachedProfile);
                        // Background sync to DB if it's missing there but we have it here
                        supabase.from("user_profiles").upsert([cachedProfile]).then(({ error }) => {
                            if (error) console.error("Auto-sync failed:", error);
                        });
                    }
                } else {
                    // Fallback to auth metadata if profile doesn't exist anywhere
                    const fallbackProfile: UserProfile = {
                        id: user.id,
                        user_id: user.id,
                        display_name: user.user_metadata?.full_name || user.user_metadata?.display_name || user.email?.split('@')[0] || "User",
                        date_of_birth: null,
                        gender: null,
                        phone: null,
                        pin_hash: null,
                        biometric_enabled: false,
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString(),
                    };
                    setProfile(fallbackProfile);
                    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(fallbackProfile));
                }
            }
        } catch (error: any) {
            console.error("Error fetching profile:", error);
        } finally {
            setLoading(false);
        }
    };

    const updateProfile = async (updates: Partial<UserProfile>) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Not authenticated");

            // Check if profile exists first
            const { data: existingProfile } = await supabase
                .from("user_profiles")
                .select("id")
                .eq("user_id", user.id)
                .maybeSingle();

            let data, error;

            if (existingProfile) {
                const result = await supabase
                    .from("user_profiles")
                    .update(updates)
                    .eq("user_id", user.id)
                    .select()
                    .single();
                data = result.data;
                error = result.error;
            } else {
                // Create new profile if it doesn't exist
                const result = await supabase
                    .from("user_profiles")
                    .insert([{ ...updates, user_id: user.id }])
                    .select()
                    .single();
                data = result.data;
                error = result.error;
            }

            if (error) throw error;

            const updatedProfile = data as UserProfile;
            setProfile(updatedProfile);
            localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updatedProfile));

            // Update auth metadata as well for consistency
            if (updates.display_name) {
                await supabase.auth.updateUser({
                    data: { display_name: updates.display_name }
                });
            }

            toast({
                title: "Profile Updated",
                description: "Your profile has been saved.",
            });
            return data;
        } catch (error: any) {
            console.error("Error updating profile:", error);
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive",
            });
            throw error;
        }
    };

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
                fetchProfile();
            } else if (event === 'SIGNED_OUT') {
                setProfile(null);
                // We DON'T remove the profile from localStorage anymore.
                // This allows the app to "remember" the device data for the next PIN login.
            }
        });

        fetchProfile();

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    return (
        <UserContext.Provider value={{ profile, loading, refreshProfile: fetchProfile, updateProfile }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error("useUser must be used within a UserProvider");
    }
    return context;
};
