import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { inIosApp, IOS_SIGN_IN_URL } from "@/lib/iosApp";
import type { User } from "@supabase/supabase-js";

// The iPhone app has no web address to come back to, so it uses its own link.
const returnUrl = (path: string) => (inIosApp ? IOS_SIGN_IN_URL : `${window.location.origin}${path}`);

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get current session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    // Listen for auth state changes (login, logout, token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const sendMagicLink = async (email: string, redirectPath = "/landing"): Promise<{ error?: string }> => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: returnUrl(redirectPath) },
    });
    return error ? { error: error.message } : {};
  };

  const signInWith = (provider: "google" | "apple") => async (redirectPath: string): Promise<{ error?: string }> => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: returnUrl(redirectPath), skipBrowserRedirect: inIosApp },
    });
    if (error) return { error: error.message };
    if (inIosApp && data.url) await (await import("@/lib/nativeAuth")).openSignInPage(data.url);
    return {};
  };

  const logout = () => supabase.auth.signOut();

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    sendMagicLink,
    signInWithGoogle: signInWith("google"),
    signInWithApple: signInWith("apple"),
    logout,
    isLoggingOut: false,
  };
}
