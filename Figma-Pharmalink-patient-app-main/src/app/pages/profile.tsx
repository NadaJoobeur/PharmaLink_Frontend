import { useNavigate } from "react-router";
import {
  User,
  MapPin,
  Bell,
  ChevronRight,
  MessageSquareWarning,
} from "lucide-react";
import { useAppContext } from "../context/app-context";

export function ProfilePage() {
  const navigate = useNavigate();
  const { userName, reservations } = useAppContext();

  const totalReservations = reservations.length;
  const activeReservations = reservations.filter(
    (r) => r.status === "pending" || r.status === "confirmed" || r.status === "ready"
  ).length;

  const menuSections = [
    {
      title: "Compte",
      items: [
        {
          icon: User,
          label: "Modifier Informations Personnelles",
          color: "#0EA5A4",
          path: "/profile/edit-personal-info",
        },
        {
          icon: MapPin,
          label: "Permission de Localisation",
          color: "#2563EB",
          path: "/profile/default-address",
        },
        {
          icon: Bell,
          label: "Permission de Notifications",
          color: "#D97706",
          path: "/profile/notification-preferences",
        },
      ],
    },
    {
      title: "Aide",
      items: [
        {
          icon: MessageSquareWarning,
          label: "Faire une réclamation",
          color: "#D97706",
          path: "/help/submit-claim",
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FFFE]">
      <div className="bg-white border-b border-[#E5E7EB] px-5 pt-6 pb-5">
        <h2 className="text-[#111827] mb-5">Profil</h2>

        {/* User Card */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-[#0EA5A4] to-[#0B8C8B] rounded-2xl flex items-center justify-center">
            <span className="text-white text-[22px]">
              {userName
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </span>
          </div>
          <div>
            <h3 className="text-[#111827]">{userName}</h3>
            <p className="text-[#6B7280] text-[14px]">sarah.martin@email.com</p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-3 mt-4">
          <div className="flex-1 bg-[#F0FDFA] rounded-xl p-3 text-center">
            <p className="text-[#0EA5A4] text-[20px]">{totalReservations}</p>
            <p className="text-[#6B7280] text-[12px]">Réservations</p>
          </div>
          <div className="flex-1 bg-[#EFF6FF] rounded-xl p-3 text-center">
            <p className="text-[#2563EB] text-[20px]">{activeReservations}</p>
            <p className="text-[#6B7280] text-[12px]">En cours</p>
          </div>
        </div>
      </div>

      <div className="px-5 pt-4 pb-8">
        {menuSections.map((section) => (
          <div key={section.title} className="mb-5">
            <p className="text-[#6B7280] text-[12px] mb-2 uppercase tracking-wider">
              {section.title}
            </p>
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
              {section.items.map((item, i) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    onClick={() => item.path && navigate(item.path)}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 text-left active:bg-[#F3F4F6] hover:bg-[#F9FAFB] transition-colors ${
                      i < section.items.length - 1
                        ? "border-b border-[#F3F4F6]"
                        : ""
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${item.color}15` }}
                    >
                      <Icon size={16} style={{ color: item.color }} />
                    </div>
                    <span className="flex-1 text-[#374151] text-[14px]">
                      {item.label}
                    </span>
                    <ChevronRight size={16} className="text-[#D1D5DB]" />
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <p className="text-center text-[#9CA3AF] text-[11px] mt-6">
          PharmaLink v1.0.0 — Vos données sont protégées
        </p>
      </div>
    </div>
  );
}