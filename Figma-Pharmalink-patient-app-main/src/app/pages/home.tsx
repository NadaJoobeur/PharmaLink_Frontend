import { useNavigate } from "react-router";
import {
  Search,
  Camera,
  MapPin,
  ChevronRight,
  Package,
} from "lucide-react";
import { useAppContext } from "../context/app-context";
import { StatusBadge } from "../components/status-badge";
import { pharmacies, medications } from "../data/mock-data";

export function HomePage() {
  const navigate = useNavigate();
  const { userName, reservations } = useAppContext();

  const activeReservations = reservations.filter(
    (r) => r.status === "pending" || r.status === "confirmed" || r.status === "ready"
  );

  const getPharmacyName = (id: string) =>
    pharmacies.find((p) => p.id === id)?.name || "";
  const getMedName = (id: string) =>
    medications.find((m) => m.id === id)?.name || "";

  const firstName = userName.split(" ")[0];

  return (
    <div className="px-5 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-[#6B7280] text-[14px]">Bonjour,</p>
          <h2 className="text-[#111827]">{firstName}</h2>
        </div>
      </div>

      {/* Quick Search */}
      <button
        onClick={() => navigate("/search")}
        className="w-full bg-white rounded-2xl border border-[#E5E7EB] px-4 py-3.5 flex items-center gap-3 shadow-sm mb-6 active:bg-[#F3F4F6] hover:border-[#0EA5A4]/30 hover:shadow-md transition-all"
      >
        <Search size={20} className="text-[#9CA3AF]" />
        <span className="text-[#9CA3AF] text-[15px]">
          Rechercher un médicament...
        </span>
      </button>

      {/* Quick Tips — Le saviez-vous ? */}
      <div
        className="bg-gradient-to-br from-[#0EA5A4] to-[#0B8C8B] rounded-2xl p-5 text-white mb-8 shadow-lg cursor-pointer active:scale-[0.98] hover:shadow-xl transition-all"
        onClick={() => navigate("/scan")}
      >
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <Camera size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-white mb-0.5">Le saviez-vous ?</h3>
            <p className="text-white/80 text-[14px] leading-relaxed">
              Scannez votre ordonnance pour trouver automatiquement tous vos
              médicaments et les réserver en une seule fois.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end">
          <span className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 text-white text-[14px] flex items-center gap-1.5 active:bg-white/30 transition-colors">
            <Camera size={15} />
            Scanner maintenant
            <ChevronRight size={15} />
          </span>
        </div>
      </div>

      {/* Active Reservations */}
      {activeReservations.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[#111827]">Réservations en cours</h3>
            <button
              onClick={() => navigate("/history")}
              className="text-[#0EA5A4] text-[13px] flex items-center gap-0.5"
            >
              Tout voir <ChevronRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeReservations.slice(0, 3).map((res) => (
              <button
                key={res.id}
                onClick={() => navigate(`/reservation/${res.id}`)}
                className="w-full bg-white rounded-2xl p-4 border border-[#E5E7EB] shadow-sm text-left active:bg-[#F3F4F6] hover:border-[#0EA5A4]/30 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Package size={16} className="text-[#0EA5A4]" />
                    <span className="text-[#374151] text-[14px]">
                      {getPharmacyName(res.pharmacyId)}
                    </span>
                  </div>
                  <StatusBadge status={res.status} size="sm" />
                </div>
                <div className="text-[#6B7280] text-[13px]">
                  {res.medications.map((m) => getMedName(m.medicationId)).join(", ")}
                </div>
                {res.status !== "pending" && (
                  <div className="text-[#9CA3AF] text-[12px] mt-1.5 flex items-center gap-1">
                    <span>
                      Retrait avant le{" "}
                      {new Date(res.deadline).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}