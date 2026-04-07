import { useState } from "react";
import { useNavigate } from "react-router";
import { Clock, Package, ChevronRight, Inbox } from "lucide-react";
import { useAppContext } from "../context/app-context";
import { StatusBadge } from "../components/status-badge";
import { pharmacies, medications, ReservationStatus } from "../data/mock-data";

const filterOptions: { label: string; value: ReservationStatus | "all" }[] = [
  { label: "Toutes", value: "all" },
  { label: "En cours", value: "pending" },
  { label: "Confirmées", value: "confirmed" },
  { label: "Récupérées", value: "retrieved" },
  { label: "Expirées", value: "expired" },
];

export function HistoryPage() {
  const navigate = useNavigate();
  const { reservations } = useAppContext();
  const [filter, setFilter] = useState<ReservationStatus | "all">("all");

  const filtered =
    filter === "all"
      ? reservations
      : reservations.filter((r) => r.status === filter);

  const getPharmacyName = (id: string) =>
    pharmacies.find((p) => p.id === id)?.name || "";
  const getMedName = (id: string) =>
    medications.find((m) => m.id === id)?.name || "";

  return (
    <div className="min-h-screen bg-[#F8FFFE]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E7EB] px-5 pt-6 pb-3">
        <h2 className="text-[#111827] mb-3">Historique</h2>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 no-scrollbar">
          {filterOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`px-3.5 py-1.5 rounded-full text-[13px] whitespace-nowrap transition-colors ${
                filter === opt.value
                  ? "bg-[#0EA5A4] text-white"
                  : "bg-[#F3F4F6] text-[#374151]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 pt-4">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-[#F3F4F6] rounded-full flex items-center justify-center mx-auto mb-4">
              <Inbox size={28} className="text-[#9CA3AF]" />
            </div>
            <p className="text-[#374151] mb-1">Aucune réservation</p>
            <p className="text-[#6B7280] text-[14px]">
              {filter === "all"
                ? "Vos réservations apparaîtront ici"
                : "Aucune réservation avec ce statut"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filtered.map((res) => (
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

                <div className="text-[#6B7280] text-[13px] mb-1.5">
                  {res.medications
                    .map(
                      (m) =>
                        `${getMedName(m.medicationId)} x${m.quantity}`
                    )
                    .join(", ")}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[#9CA3AF] text-[12px]">
                    <Clock size={12} />
                    <span>
                      {new Date(res.createdAt).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <ChevronRight size={16} className="text-[#D1D5DB]" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}