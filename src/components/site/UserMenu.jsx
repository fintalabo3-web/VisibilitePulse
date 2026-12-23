import { Link } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, MessageCircle, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";
import { initials } from "@/lib/format";

export default function UserMenu() {
  const { user, isAuthenticated, isLoadingAuth, logout } = useAuth();
  const { t } = useI18n();

  if (isLoadingAuth) return <div className="h-9 w-9 animate-pulse rounded-full bg-secondary" />;

  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="sm" className="hidden rounded-full sm:inline-flex">
          <Link to="/login">{t("nav.login")}</Link>
        </Button>
        <Button asChild size="sm" className="rounded-full px-4">
          <Link to="/register">{t("nav.join")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="rounded-full ring-offset-2 ring-offset-background transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={t("nav.profile")}
        >
          <Avatar className="h-9 w-9 border border-border/70">
            <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
              {initials(user?.full_name || user?.email || "L")}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
          {user?.email}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/tableau-de-bord">
            <LayoutDashboard className="mr-2 h-4 w-4" /> {t("nav.dashboard")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/tableau-de-bord/messages">
            <MessageCircle className="mr-2 h-4 w-4" /> {t("nav.messages")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/tableau-de-bord/profil">
            <UserRound className="mr-2 h-4 w-4" /> {t("nav.profile")}
          </Link>
        </DropdownMenuItem>
        {user?.role === "admin" && (
          <DropdownMenuItem asChild>
            <Link to="/admin">
              <ShieldCheck className="mr-2 h-4 w-4" /> {t("nav.admin")}
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => logout()}>
          <LogOut className="mr-2 h-4 w-4" /> {t("nav.logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}