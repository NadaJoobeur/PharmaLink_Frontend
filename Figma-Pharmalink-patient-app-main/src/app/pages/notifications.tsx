import { useNavigate } from "react-router";
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  XCircle,
  ChevronRight,
  BellOff,
} from "lucide-react";
import { useAppContext } from "../context/app-context";

const typeConfig = {
  success: { icon: CheckCircle2, color: "#16A34A", bg: "#DCFCE7" },
  warning: { icon: AlertTriangle, color: "#D97706", bg: "#FEF3C7" },
  info: { icon: Info, color: "#2563EB", bg: "#DBEAFE" },
  error: { icon: XCircle, color: "#DC2626", bg: "#FEE2E2" },
};

export function NotificationsPage() {
  const navigate = useNavigate();
  const { notifications, markNotificationRead } = useAppContext();

  const handleClick = (notifId: string, reservationId?: string) => {
    markNotificationRead(notifId);
    if (reservationId) {
      navigate(`/reservation/${reservationId}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FFFE]">
      <div className="bg-white border-b border-[#E5E7EB] px-5 pt-6 pb-3">
        <h2 className="text-[#111827]">Notifications</h2>
      </div>

      <div className="px-5 pt-4">
        {notifications.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-[#F3F4F6] rounded-full flex items-center justify-center mx-auto mb-4">
              <BellOff size={28} className="text-[#9CA3AF]" />
            </div>
            <p className="text-[#374151] mb-1">Pas de notifications</p>
            <p className="text-[#6B7280] text-[14px]">
              Vous serez notifié ici des mises à jour
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {notifications.map((notif) => {
              const config = typeConfig[notif.type];
              const Icon = config.icon;
              return (
                <button
                  key={notif.id}
                  onClick={() =>
                    handleClick(notif.id, notif.reservationId)
                  }
                  className={`w-full rounded-2xl p-4 border shadow-sm text-left flex gap-3 active:opacity-90 hover:shadow-md transition-all ${
                    notif.read
                      ? "bg-white border-[#E5E7EB] hover:border-[#E5E7EB]/80"
                      : "bg-white border-[#0EA5A4]/20 hover:border-[#0EA5A4]/40"
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: config.bg }}
                  >
                    <Icon size={18} style={{ color: config.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[#111827] text-[14px]">
                        {notif.title}
                      </p>
                      {!notif.read && (
                        <div className="w-2 h-2 bg-[#0EA5A4] rounded-full flex-shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-[#6B7280] text-[13px] mt-0.5 line-clamp-2">
                      {notif.message}
                    </p>
                    <p className="text-[#9CA3AF] text-[11px] mt-1.5">
                      {notif.time}
                    </p>
                  </div>
                  {notif.reservationId && (
                    <ChevronRight
                      size={16}
                      className="text-[#D1D5DB] flex-shrink-0 mt-3"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}