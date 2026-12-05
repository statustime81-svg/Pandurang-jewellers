import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../../lib/supabaseClient";

export type CustomerProfile = {
  id: string;
  full_name: string;
  phone: string | null;
  role: "customer" | "admin" | "staff";
  is_active: boolean;
};

type AuthResult = { error: string | null; needsEmailConfirmation?: boolean; role?: CustomerProfile["role"]; isActive?: boolean };

type AuthValue = {
  user: User | null;
  profile: CustomerProfile | null;
  loading: boolean;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (details: { fullName: string; phone: string; email: string; password: string }) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoading(false);
      return;
    }

    let active = true;
    const loadProfile = async (userId: string) => {
      const { data } = await client
        .from("profiles")
        .select("id, full_name, phone, role, is_active")
        .eq("id", userId)
        .maybeSingle();
      if (active) setProfile(data as CustomerProfile | null);
    };

    client.auth.getSession().then(({ data }) => {
      if (!active) return;
      const currentUser = data.session?.user ?? null;
      setUser(currentUser);
      if (currentUser) void loadProfile(currentUser.id);
      else setProfile(null);
      setLoading(false);
    });

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) void loadProfile(currentUser.id);
      else setProfile(null);
      setLoading(false);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthValue>(() => ({
    user,
    profile,
    loading,
    configured: isSupabaseConfigured,
    async signIn(email, password) {
      if (!supabase) return { error: "Supabase setup is missing. Add the project URL and anon key to .env.local." };
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      const { data: accountProfile, error: profileError } = await supabase
        .from("profiles")
        .select("role, is_active")
        .eq("id", data.user.id)
        .maybeSingle();
      if (profileError || !accountProfile) {
        await supabase.auth.signOut();
        return { error: profileError?.message ?? "Account profile is missing. Please contact the store administrator." };
      }
      if (!accountProfile.is_active) {
        await supabase.auth.signOut();
        return { error: "This account is inactive. Please contact the store administrator." };
      }
      return { error: null, role: accountProfile.role as CustomerProfile["role"], isActive: accountProfile.is_active };
    },
    async signUp(details) {
      if (!supabase) return { error: "Supabase setup is missing. Add the project URL and anon key to .env.local." };
      const { data, error } = await supabase.auth.signUp({
        email: details.email,
        password: details.password,
        options: {
          data: { full_name: details.fullName, phone: details.phone },
          emailRedirectTo: window.location.origin + "/account",
        },
      });
      return {
        error: error?.message ?? null,
        needsEmailConfirmation: !error && !data.session,
      };
    },
    async signOut() {
      if (!supabase) return { error: "Supabase setup is missing." };
      const { error } = await supabase.auth.signOut();
      return { error: error?.message ?? null };
    },
  }), [user, profile, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
