import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { trackVisit } from "@/lib/server-fns";

export default function VisitTracker() {
  const track = useServerFn(trackVisit);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    if (pathname.startsWith("/tableau-de-bord") || pathname.startsWith("/admin")) return;
    track({ data: { path: pathname } }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}