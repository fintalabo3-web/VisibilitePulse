import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export function useSiteSetting() {
  return useQuery({
    queryKey: ["site-setting"],
    enabled: Boolean(supabase),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_setting")
        .select("*")
        .eq("setting_key", "main")
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}
