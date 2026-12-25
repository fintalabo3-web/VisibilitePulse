import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo } from "react";
import { getCurrentAppUser, signOut, onAuthStateChange } from "@/lib/supabase-auth";
import { currentUrl } from "@/lib/authReturnTo";
import { isSupabaseConfigured } from "@/lib/supabase";

export const authQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => ({ user: await getCurrentAppUser(), error: null }),
  staleTime: Infinity,
  retry: false,
});

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, error, isPending } = useQuery(authQuery);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    return onAuthStateChange(() => {
      queryClient.invalidateQueries({ queryKey: authQuery.queryKey });
    });
  }, [queryClient]);

  const value = useMemo(() => ({
    user: data?.user ?? null,
    isAuthenticated: !!data?.user,
    isLoadingAuth: isPending,
    authError: error ? { type: "unknown", message: error.message ?? "Impossible de charger la session" } : null,
    refresh: () => queryClient.fetchQuery({ ...authQuery, staleTime: 0 }),
    logout: async () => {
      await signOut();
      queryClient.setQueryData(authQuery.queryKey, { user: null, error: null });
      window.location.assign("/");
    },
    navigateToLogin: () => {
      window.location.assign("/login?returnTo=" + encodeURIComponent(currentUrl()));
    },
  }), [data, error, isPending, queryClient]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
