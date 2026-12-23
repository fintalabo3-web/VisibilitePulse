import { Outlet } from "@tanstack/react-router";
import Header from "./site/Header";
import Footer from "./site/Footer";
import BottomNav from "./site/BottomNav";
import VisitTracker from "./site/VisitTracker";

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <VisitTracker />
      <Header />
      <main className="flex-1 pb-28 md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}