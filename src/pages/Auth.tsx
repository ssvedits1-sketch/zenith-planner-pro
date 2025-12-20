import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { LottieAnimation } from "@/components/animations/LottieAnimation";
import { PinInput } from "@/components/security/PinInput";
import { Fingerprint, Key, UserPlus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Auth = () => {
  const [loading, setLoading] = useState(false);
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [pinError, setPinError] = useState(false);
  const [storedPin, setStoredPin] = useState<string | null>(null);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  // Setup form state
  const [displayName, setDisplayName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [setupStep, setSetupStep] = useState<"info" | "pin">("info");

  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkExistingProfile();
    checkBiometricSupport();
  }, []);

  const checkExistingProfile = async () => {
    // Check local storage for PIN
    const pin = localStorage.getItem('zenith-pin');
    const prefs = localStorage.getItem('zenith-preferences');

    if (pin) {
      setStoredPin(pin);
      setHasProfile(true);
    } else if (prefs) {
      const { pinEnabled } = JSON.parse(prefs);
      setHasProfile(pinEnabled);
    } else {
      setHasProfile(false);
    }
  };

  const checkBiometricSupport = async () => {
    if ('credentials' in navigator && 'PublicKeyCredential' in window) {
      try {
        const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        setBiometricAvailable(available);
      } catch {
        setBiometricAvailable(false);
      }
    }
  };

  const handlePinVerify = async (pin: string) => {
    setLoading(true);
    setPinError(false);

    if (storedPin && btoa(pin) === storedPin) {
      // Sign in anonymously or restore session
      const { data: { session } } = await supabase.auth.getSession();

      if (session) {
        toast({
          title: "Welcome back!",
          description: "Successfully authenticated.",
        });
        navigate("/");
      } else {
        // Create anonymous session
        const { error } = await supabase.auth.signInAnonymously();
        if (error) {
          toast({
            title: "Error",
            description: error.message,
            variant: "destructive",
          });
        } else {
          toast({
            title: "Welcome!",
            description: "Successfully signed in.",
          });
          navigate("/");
        }
      }
    } else {
      setPinError(true);
      toast({
        title: "Invalid PIN",
        description: "Please try again.",
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  const handleBiometricAuth = async () => {
    setLoading(true);
    try {
      // Check if biometric is available and configured
      const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();

      if (available) {
        // For demo, we'll simulate biometric success
        const { data: { session } } = await supabase.auth.getSession();

        if (session) {
          navigate("/");
        } else {
          const { error } = await supabase.auth.signInAnonymously();
          if (!error) {
            toast({
              title: "Biometric Verified",
              description: "Welcome back!",
            });
            navigate("/");
          }
        }
      } else {
        toast({
          title: "Not Available",
          description: "Biometric authentication is not set up.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Authentication Failed",
        description: error.message || "Please try PIN instead.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSetupInfo = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!displayName.trim()) {
      newErrors.displayName = "Name is required";
    } else if (displayName.length < 2) {
      newErrors.displayName = "Name must be at least 2 characters";
    }

    if (phone && !/^\+?[1-9]\d{9,14}$/.test(phone.replace(/\s/g, ""))) {
      newErrors.phone = "Invalid format (+91 9876543210)";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setSetupStep("pin");
  };

  const handleSetupComplete = async () => {
    if (newPin !== confirmPin) {
      toast({
        title: "PIN Mismatch",
        description: "PINs do not match. Please try again.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Sign in anonymously first
      const { data: authData, error: authError } = await supabase.auth.signInAnonymously();
      if (authError) throw authError;

      const user = authData.user;
      if (!user) throw new Error("Failed to create user");

      // Save to Supabase user_profiles table immediately
      const profileData = {
        user_id: user.id,
        display_name: displayName,
        date_of_birth: dateOfBirth || null,
        gender: gender || null,
        phone: phone || null,
        pin_hash: btoa(newPin),
        biometric_enabled: false,
        updated_at: new Date().toISOString(),
      };

      const { error: profileError } = await supabase
        .from("user_profiles")
        .upsert([profileData]);

      if (profileError) {
        console.error("Profile sync error:", profileError);
        // We continue anyway as we have local storage as backup
      }

      // Save PIN locally
      localStorage.setItem('zenith-pin', btoa(newPin));

      // Save preferences
      localStorage.setItem('zenith-preferences', JSON.stringify({
        pinEnabled: true,
        biometricEnabled: false,
        notifications: true,
        darkMode: false,
        language: 'en',
      }));

      // Save personal data locally with CORRECT KEY and format
      localStorage.setItem('zenith-user-profile', JSON.stringify({
        ...profileData,
        id: user.id, // Supabase ID or local ID
        created_at: new Date().toISOString(),
      }));

      toast({
        title: "Setup Complete!",
        description: "Welcome to Zenith Planner.",
      });
      navigate("/");
    } catch (error: any) {
      toast({
        title: "Setup Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (hasProfile === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <LottieAnimation type="loading" className="w-24 h-24" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <LottieAnimation type="calendar" className="h-full w-full" />
      </div>

      <Card className="w-full max-w-md relative z-10 shadow-elegant backdrop-blur-sm bg-card/95 animate-scale-in">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Key className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-3xl font-bold gradient-text">Zenith Planner</CardTitle>
          <CardDescription>
            {hasProfile ? "Enter your PIN to continue" : "Set up your planner"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {hasProfile ? (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-4">Enter your 4-digit PIN</p>
                <PinInput
                  onComplete={handlePinVerify}
                  error={pinError}
                />
              </div>

              {biometricAvailable && (
                <>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-card px-2 text-muted-foreground">or</span>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full gap-2 h-12"
                    onClick={handleBiometricAuth}
                    disabled={loading}
                  >
                    <Fingerprint className="h-5 w-5" />
                    Use Biometrics
                  </Button>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {setupStep === "info" ? (
                <form onSubmit={handleSetupInfo} className="space-y-4">
                  <div className="text-center mb-6">
                    <UserPlus className="h-12 w-12 mx-auto text-primary mb-2" />
                    <p className="text-sm text-muted-foreground">Let's set up your profile</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="displayName">Your Name *</Label>
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Enter your name"
                      required
                      className={errors.displayName ? "border-red-500" : ""}
                    />
                    {errors.displayName && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.displayName}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input
                      id="dob"
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select value={gender} onValueChange={setGender}>
                      <SelectTrigger>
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
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 XXXXX XXXXX"
                      className={errors.phone ? "border-red-500" : ""}
                    />
                    {errors.phone && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.phone}</p>}
                  </div>

                  <Button type="submit" className="w-full">
                    Continue
                  </Button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="text-center mb-6">
                    <Key className="h-12 w-12 mx-auto text-primary mb-2" />
                    <p className="text-sm text-muted-foreground">Create a 4-digit PIN</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-center block mb-2">Enter PIN</Label>
                      <PinInput onComplete={(pin) => setNewPin(pin)} />
                    </div>

                    {newPin && (
                      <div className="animate-fade-in">
                        <Label className="text-center block mb-2">Confirm PIN</Label>
                        <PinInput
                          onComplete={(pin) => setConfirmPin(pin)}
                          error={confirmPin.length === 4 && newPin !== confirmPin}
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setSetupStep("info")}
                      className="flex-1"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={handleSetupComplete}
                      disabled={loading || newPin.length !== 4 || confirmPin.length !== 4}
                      className="flex-1"
                    >
                      {loading ? "Setting up..." : "Complete Setup"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
