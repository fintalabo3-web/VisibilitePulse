import { createFileRoute, Outlet } from "@tanstack/react-router";
import DashboardNav from "@/components/dashboard/DashboardNav";

export const Route = createFileRoute("/_authed/tableau-de-bord")({
  component: DashboardLayout,
});

function DashboardLayout() {
  return (
    <div className="container-page py-8 lg:py-12">
      <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
        <DashboardNav />
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}