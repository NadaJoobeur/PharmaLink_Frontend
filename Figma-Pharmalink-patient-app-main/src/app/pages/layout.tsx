import { Outlet } from "react-router";
import { SidebarNav } from "../components/sidebar-nav";
import { HamburgerMenu } from "../components/hamburger-menu";

export function AppLayout() {
  return (
    <div className="min-h-screen bg-[#F8FFFE] relative flex">
      {/* Desktop sidebar — visible on md+ */}
      <SidebarNav />

      {/* Mobile hamburger top bar + drawer — hidden on md+ */}
      <HamburgerMenu />

      {/* Main content area */}
      <div className="flex-1 min-w-0">
        {/* pt-14 on mobile to clear the fixed top bar; no extra padding on desktop */}
        <div className="pt-14 md:pt-0 pb-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
