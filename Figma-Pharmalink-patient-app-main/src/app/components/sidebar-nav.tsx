import { Home, Search, Clock, Bell, User } from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { useAppContext } from "../context/app-context";
import { LogoutIcon } from "./logout-icon";

const navItems = [
  { path: "/home", icon: Home, label: "Accueil" },
  { path: "/search", icon: Search, label: "Recherche" },
  { path: "/history", icon: Clock, label: "Historique" },
  { path: "/notifications", icon: Bell, label: "Alertes" },
  { path: "/profile", icon: User, label: "Profil" },
];

export function SidebarNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount, setIsAuthenticated } = useAppContext();

  const handleLogout = () => {
    setIsAuthenticated(false);
    navigate("/");
  };

  return (
    <aside className="hidden md:flex flex-col w-60 bg-white border-r border-[#E5E7EB] min-h-screen sticky top-0 shrink-0">
      {/* Brand */}
      <div className="px-5 pt-6 pb-4 border-b border-[#E5E7EB]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-[#0EA5A4] rounded-xl flex items-center justify-center">
            <span className="text-white text-[16px]">P</span>
          </div>
          <span className="text-[#0EA5A4] text-[18px]">PharmaLink</span>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 pt-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path === "/home" && location.pathname === "/");
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors relative ${
                isActive
                  ? "bg-[#F0FDFA] text-[#0EA5A4]"
                  : "text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#374151]"
              }`}
            >
              <div className="relative">
                <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
                {item.path === "/notifications" && unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-[#DC2626] text-white rounded-full min-w-[16px] h-4 flex items-center justify-center px-1 text-[10px]">
                    {unreadCount}
                  </span>
                )}
              </div>
              <span className="text-[14px]">{item.label}</span>
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-[#0EA5A4] rounded-r-full" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer — logout + version */}
      <div className="px-3 pb-6 pt-3 border-t border-[#E5E7EB]">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#DC2626] hover:bg-[#FEE2E2] active:bg-[#FEE2E2] transition-colors mb-2"
        >
          <LogoutIcon size={20} />
          <span className="text-[14px]">Se déconnecter</span>
        </button>
        <p className="text-[#9CA3AF] text-[11px] text-center">
          PharmaLink v1.0.0
        </p>
      </div>
    </aside>
  );
}