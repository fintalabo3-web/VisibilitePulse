import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/AuthContext";

export function useMyProfile() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my-profile", user?.id],
    enabled: Boolean(user?.id && supabase),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profile")
        .select("*")
        .eq("created_by_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}
