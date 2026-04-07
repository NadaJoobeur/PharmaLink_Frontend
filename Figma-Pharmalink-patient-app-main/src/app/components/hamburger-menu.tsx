import { useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { Home, Search, Clock, Bell, User, X, Menu } from "lucide-react";
import { useAppContext } from "../context/app-context";
import { LogoutIcon } from "./logout-icon";

const navItems = [
  { path: "/home", icon: Home, label: "Accueil" },
  { path: "/search", icon: Search, label: "Recherche" },
  { path: "/history", icon: Clock, label: "Historique" },
  { path: "/notifications", icon: Bell, label: "Alertes" },
  { path: "/profile", icon: User, label: "Profil" },
];

export function HamburgerMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount, setIsAuthenticated } = useAppContext();

  const handleNavigate = (path: string) => {
    navigate(path);
    setIsOpen(false);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setIsOpen(false);
    navigate("/");
  };

  return (
    <>
      {/* ── Fixed mobile top bar (hidden on md+) ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white border-b border-[#E5E7EB] z-40 flex items-center px-4">
        {/* Hamburger trigger */}
        <button
          onClick={() => setIsOpen(true)}
          className="p-2 -ml-1 text-[#374151] hover:bg-[#F3F4F6] rounded-xl transition-colors"
          aria-label="Ouvrir le menu"
        >
          <Menu size={22} />
        </button>

        {/* Brand centred */}
        <div className="flex items-center gap-2 absolute left-1/2 -translate-x-1/2">
          <div className="w-7 h-7 bg-[#0EA5A4] rounded-lg flex items-center justify-center">
            <span className="text-white text-[13px]">P</span>
          </div>
          <span className="text-[#0EA5A4] text-[16px]">PharmaLink</span>
        </div>

        {/* Notification badge (right side) */}
        <div className="ml-auto">
          {unreadCount > 0 && (
            <button
              onClick={() => handleNavigate("/notifications")}
              className="relative p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] rounded-xl transition-colors"
              aria-label="Notifications"
            >
              <Bell size={20} />
              <span className="absolute top-0 right-0 bg-[#DC2626] text-white rounded-full min-w-[16px] h-4 flex items-center justify-center px-1 text-[10px]">
                {unreadCount}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* ── Backdrop ── */}
      <div
        className={`md:hidden fixed inset-0 bg-black/40 z-50 transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsOpen(false)}
      />

      {/* ── Slide-in drawer ── */}
      <div
        className={`md:hidden fixed top-0 left-0 h-full w-72 bg-white z-50 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer header */}
        <div className="px-5 pt-5 pb-4 border-b border-[#E5E7EB] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-[#0EA5A4] rounded-xl flex items-center justify-center">
              <span className="text-white text-[16px]">P</span>
            </div>
            <span className="text-[#0EA5A4] text-[18px]">PharmaLink</span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 text-[#6B7280] hover:bg-[#F3F4F6] rounded-xl transition-colors"
            aria-label="Fermer le menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-3 pt-4 space-y-1">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path === "/home" && location.pathname === "/");
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => handleNavigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors relative ${
                  isActive
                    ? "bg-[#F0FDFA] text-[#0EA5A4]"
                    : "text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#374151]"
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-[#0EA5A4] rounded-r-full" />
                )}
                <div className="relative">
                  <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
                  {item.path === "/notifications" && unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-[#DC2626] text-white rounded-full min-w-[16px] h-4 flex items-center justify-center px-1 text-[10px]">
                      {unreadCount}
                    </span>
                  )}
                </div>
                <span className="text-[14px]">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout + version footer */}
        <div className="shrink-0 px-3 pt-3 pb-8 border-t border-[#E5E7EB]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#DC2626] hover:bg-[#FEE2E2] active:bg-[#FEE2E2] transition-colors"
          >
            <LogoutIcon size={20} />
            <span className="text-[14px]">Se déconnecter</span>
          </button>
          <p className="text-[#9CA3AF] text-[11px] text-center mt-3">
            PharmaLink v1.0.0
          </p>
        </div>
      </div>
    </>
  );
}
