import { useUser, UserProfile } from "@/contexts/UserContext";

export type { UserProfile };

export const useUserProfile = () => {
  const { profile, loading, refreshProfile, updateProfile } = useUser();

  const verifyPin = async (pin: string): Promise<boolean> => {
    if (!profile?.pin_hash) return false;
    return btoa(pin) === profile.pin_hash;
  };

  const setPin = async (pin: string) => {
    const pinHash = btoa(pin);
    return updateProfile({ pin_hash: pinHash });
  };

  return {
    profile,
    loading,
    fetchProfile: refreshProfile,
    createProfile: updateProfile, // Map create to update as our context handles upsert
    updateProfile,
    verifyPin,
    setPin,
  };
};
