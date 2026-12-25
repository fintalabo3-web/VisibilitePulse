import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Download, Menu } from "lucide-react";
import Brand from "./Brand";
import UserMenu from "./UserMenu";
import LangSwitch from "./LangSwitch";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const NAV = [
  { to: "/explorer", key: "nav.explore" },
  { to: "/missions", key: "nav.missions" },
  { to: "/visibilite", key: "nav.pro" },
  { to: "/communaute", key: "nav.community" },
  { to: "/faq", key: "nav.faq" },
];

export default function Header() {
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setInstalled(window.matchMedia?.("(display-mode: standalone)")?.matches || window.navigator.standalone === true);
    const beforeInstall = (event) => { event.preventDefault(); setInstallPrompt(event); };
    const onInstalled = () => { setInstalled(true); setInstallPrompt(null); };
    window.addEventListener("beforeinstallprompt", beforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", beforeInstall); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  const installApp = async () => {
    if (!installPrompt) {
      toast.info("Pour installer VisibilitéPulse, ouvrez le menu ⋮ de Chrome puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».");
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice?.outcome === "accepted") setInstallPrompt(null);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-6">
          <Brand />
          <nav className="hidden items-center gap-0.5 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[13.5px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                  pathname.startsWith(item.to) && "bg-secondary text-foreground",
                )}
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {!installed && <Button type="button" size="sm" variant="outline" onClick={installApp} className="rounded-full px-2.5 sm:px-3"><Download className="mr-1 h-4 w-4" /><span className="hidden sm:inline">Installer</span><span className="sm:hidden">App</span></Button>}
          <LangSwitch className="hidden sm:inline-flex" />
          <UserMenu />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label={t("nav.menu")}>
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86%] max-w-sm">
              <SheetTitle className="font-display text-xl font-normal">VisibilitéPulse</SheetTitle>
              {!installed && <Button type="button" variant="outline" onClick={() => { installApp(); setOpen(false); }} className="mt-5 w-full rounded-full"><Download className="mr-2 h-4 w-4" /> Installer VisibilitéPulse</Button>}
              <div className="mt-6 flex flex-col gap-1">
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    {t(item.key)}
                  </Link>
                ))}
                {isAuthenticated && (
                  <Link
                    to="/tableau-de-bord"
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    {t("nav.dashboard")}
                  </Link>
                )}
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-5">
                <LangSwitch />
                {!isAuthenticated && (
                  <div className="flex items-center gap-2">
                    <Button asChild variant="ghost" size="sm" className="rounded-full">
                      <Link to="/login" onClick={() => setOpen(false)}>
                        {t("nav.login")}
                      </Link>
                    </Button>
                    <Button asChild size="sm" className="rounded-full">
                      <Link to="/register" onClick={() => setOpen(false)}>
                        {t("nav.join")}
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}