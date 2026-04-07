import { Home, Search, Clock, Bell, User } from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { useAppContext } from "../context/app-context";

const navItems = [
  { path: "/home", icon: Home, label: "Accueil" },
  { path: "/search", icon: Search, label: "Recherche" },
  { path: "/history", icon: Clock, label: "Historique" },
  { path: "/notifications", icon: Bell, label: "Alertes" },
  { path: "/profile", icon: User, label: "Profil" },
];

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount } = useAppContext();

  return (
    <nav className="fixed bottom-0 left-0 right-0 md:hidden w-full bg-white border-t border-[#E5E7EB] z-50 safe-area-bottom">
      <div className="flex items-center justify-around py-2 px-1 max-w-3xl mx-auto">
        {navItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path === "/home" && location.pathname === "/");
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors min-w-[56px] relative ${
                isActive
                  ? "text-[#0EA5A4]"
                  : "text-[#6B7280] hover:text-[#374151]"
              }`}
            >
              <div className="relative">
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.2 : 1.8}
                />
                {item.path === "/notifications" && unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-[#DC2626] text-white rounded-full min-w-[16px] h-4 flex items-center justify-center px-1 text-[10px]">
                    {unreadCount}
                  </span>
                )}
              </div>
              <span className={`text-[11px] ${isActive ? "text-[#0EA5A4]" : ""}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-[#0EA5A4] rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}