import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { trackVisit } from "@/lib/server-fns";

export default function VisitTracker() {
  const track = useServerFn(trackVisit);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    if (pathname.startsWith("/tableau-de-bord") || pathname.startsWith("/admin")) return;

    const day = new Date().toISOString().slice(0, 10);
    const key = `vp_visit:${day}:${pathname}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch {
      // Continue without browser storage; server-side validation still applies.
    }

    track({ data: { path: pathname } }).catch(() => {
      try { localStorage.removeItem(key); } catch { /* Storage may be unavailable. */ }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}