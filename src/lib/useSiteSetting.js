import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useSiteSetting() {
  return useQuery({
    queryKey: ["site-setting"],
    queryFn: async () => {
      const page = await base44.entities.SiteSetting.filter({ setting_key: "main" }, { limit: 1 });
      return page.items?.[0] || null;
    },
  });
}