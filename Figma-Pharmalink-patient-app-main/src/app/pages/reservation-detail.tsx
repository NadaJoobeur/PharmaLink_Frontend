import { useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Phone,
  Pill,
  FileText,
  AlertTriangle,
  Navigation,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAppContext } from "../context/app-context";
import { StatusBadge, getStatusConfig } from "../components/status-badge";
import { pharmacies, medications } from "../data/mock-data";

export function ReservationDetailPage() {
  const { reservationId } = useParams();
  const navigate = useNavigate();
  const { reservations, updateReservationStatus } = useAppContext();
  const [showCancelModal, setShowCancelModal] = useState(false);

  const reservation = reservations.find((r) => r.id === reservationId);

  if (!reservation) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5">
        <div className="text-center">
          <p className="text-[#374151] mb-2">Réservation introuvable</p>
          <button
            onClick={() => navigate("/history")}
            className="text-[#0EA5A4] text-[14px]"
          >
            Voir l'historique
          </button>
        </div>
      </div>
    );
  }

  const pharmacy = pharmacies.find((p) => p.id === reservation.pharmacyId);
  const canCancel =
    reservation.status === "pending" || reservation.status === "confirmed";

  const handleCancel = () => {
    updateReservationStatus(reservation.id, "cancelled");
    setShowCancelModal(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FFFE]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E7EB] px-4 pt-4 pb-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 text-[#374151] hover:bg-[#F3F4F6] rounded-xl transition-colors"
          >
            <ArrowLeft size={22} />
          </button>
          <h3 className="text-[#111827]">Détail réservation</h3>
        </div>
      </div>

      <div className="px-5 pt-4 pb-24">
        {/* Status Banner */}
        <div className="flex items-center justify-between mb-5">
          <StatusBadge status={reservation.status} />
          {reservation.hasOrdonnance && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-[#DBEAFE] text-[#2563EB]">
              <FileText size={11} />
              Ordonnance
            </span>
          )}
        </div>

        {/* Pharmacy Info */}
        {pharmacy && (
          <div className="bg-white rounded-2xl p-4 border border-[#E5E7EB] shadow-sm mb-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-[#F0FDFA] rounded-xl flex items-center justify-center flex-shrink-0">
                <MapPin size={18} className="text-[#0EA5A4]" />
              </div>
              <div className="flex-1">
                <h4 className="text-[#111827] text-[15px]">
                  {pharmacy.name}
                </h4>
                <p className="text-[#6B7280] text-[13px] mt-0.5">
                  {pharmacy.address}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Phone size={12} className="text-[#9CA3AF]" />
                  <span className="text-[#6B7280] text-[13px]">
                    {pharmacy.phone}
                  </span>
                </div>
              </div>
              <button className="p-2 border border-[#E5E7EB] rounded-xl text-[#6B7280] hover:bg-[#F3F4F6] transition-colors">
                <Navigation size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Deadline */}
        {reservation.status === "confirmed" && (
          <div className="bg-[#FEF3C7] rounded-2xl p-4 flex gap-3 mb-4">
            <AlertTriangle
              size={18}
              className="text-[#D97706] flex-shrink-0 mt-0.5"
            />
            <div>
              <p className="text-[#92400E] text-[13px]">
                Retrait avant le{" "}
                <strong>
                  {new Date(reservation.deadline).toLocaleDateString("fr-FR", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </strong>
              </p>
            </div>
          </div>
        )}

        {reservation.status === "expired" && (
          <div className="bg-[#FEF3C7] rounded-2xl p-4 flex gap-3 mb-4">
            <AlertTriangle
              size={18}
              className="text-[#D97706] flex-shrink-0 mt-0.5"
            />
            <div>
              <p className="text-[#92400E] text-[13px] mb-1">
                Cette réservation a expiré.
              </p>
              <button
                onClick={() => navigate("/search")}
                className="text-[#D97706] text-[13px] underline"
              >
                Créer une nouvelle réservation
              </button>
            </div>
          </div>
        )}

        {/* Medications */}
        <h4 className="text-[#111827] mb-3 mt-5">Médicaments</h4>
        <div className="space-y-2 mb-5">
          {reservation.medications.map((rm) => {
            const med = medications.find((m) => m.id === rm.medicationId);
            if (!med) return null;
            return (
              <div
                key={rm.medicationId}
                className="bg-white rounded-2xl p-4 border border-[#E5E7EB] shadow-sm flex items-center gap-3"
              >
                <div className="w-10 h-10 bg-[#F0FDFA] rounded-xl flex items-center justify-center flex-shrink-0">
                  <Pill size={18} className="text-[#0EA5A4]" />
                </div>
                <div className="flex-1">
                  <p className="text-[#111827] text-[14px]">{med.name}</p>
                  <p className="text-[#6B7280] text-[12px]">
                    {med.dci} — {med.dosage}
                  </p>
                </div>
                <span className="text-[#6B7280] text-[14px]">
                  x{rm.quantity}
                </span>
              </div>
            );
          })}
        </div>

        {/* Status Timeline */}
        <h4 className="text-[#111827] mb-3">Historique</h4>
        <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-4">
          <div className="relative">
            {reservation.statusHistory.map((entry, i) => {
              const config = getStatusConfig(entry.status);
              const Icon = config.icon;
              const isLast = i === reservation.statusHistory.length - 1;
              return (
                <div key={i} className="flex gap-3 relative">
                  {/* Line */}
                  {!isLast && (
                    <div
                      className="absolute left-[11px] top-7 w-0.5 bg-[#E5E7EB]"
                      style={{
                        height: "calc(100% - 4px)",
                      }}
                    />
                  )}
                  {/* Dot */}
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 z-10"
                    style={{ backgroundColor: `${config.color}20` }}
                  >
                    <Icon size={12} style={{ color: config.color }} />
                  </div>
                  {/* Content */}
                  <div className="pb-4 min-w-0">
                    <p className="text-[#111827] text-[14px]">
                      {config.label}
                    </p>
                    {entry.note && (
                      <p className="text-[#6B7280] text-[12px]">
                        {entry.note}
                      </p>
                    )}
                    <p className="text-[#9CA3AF] text-[11px] mt-0.5">
                      {new Date(entry.date).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cancel button */}
        {canCancel && (
          <button
            onClick={() => setShowCancelModal(true)}
            className="w-full mt-6 border border-[#DC2626]/30 text-[#DC2626] py-3.5 rounded-xl active:bg-[#FEE2E2] hover:bg-[#FEE2E2] transition-colors"
          >
            Annuler la réservation
          </button>
        )}
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-6 sm:mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[#111827]">Annuler la réservation ?</h3>
              <button
                onClick={() => setShowCancelModal(false)}
                className="p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] rounded-xl"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-[#6B7280] text-[14px] mb-6">
              Cette action est irréversible. La pharmacie sera informée de
              l'annulation.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCancelModal(false)}
                className="flex-1 border border-[#E5E7EB] text-[#374151] py-3.5 rounded-xl active:bg-[#F3F4F6] transition-colors"
              >
                Non, garder
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 bg-[#DC2626] text-white py-3.5 rounded-xl active:bg-[#B91C1C] transition-colors"
              >
                Oui, annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}