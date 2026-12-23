import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";

export default function VisitTracker() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    if (!supabase || pathname.startsWith("/tableau-de-bord") || pathname.startsWith("/admin")) return;

    const day = new Date().toISOString().slice(0, 10);
    const key = `vp_visit:${day}:${pathname}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch {
      // Server-side IP limits remain active if browser storage is unavailable.
    }

    supabase.functions.invoke("track-public-visit", { body: { path: pathname } })
      .then(({ error }) => {
        if (error) {
          try { localStorage.removeItem(key); } catch { /* Storage may be unavailable. */ }
        }
      })
      .catch(() => {
        try { localStorage.removeItem(key); } catch { /* Storage may be unavailable. */ }
      });
  }, [pathname]);

  return null;
}
