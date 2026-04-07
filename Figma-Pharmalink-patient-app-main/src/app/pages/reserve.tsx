import { useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Pill,
  Plus,
  Minus,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ChevronRight,
  FileText,
  Info,
} from "lucide-react";
import { useAppContext } from "../context/app-context";
import { pharmacies, medications, Reservation } from "../data/mock-data";

export function ReservePage() {
  const { pharmacyId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addReservation, selectedMedications: contextMeds, hasScannedOrdonnance } = useAppContext();

  const pharmacy = pharmacies.find((p) => p.id === pharmacyId);
  const passedMedIds = (location.state as any)?.medicationIds || contextMeds;

  // Only include medications that are available at this pharmacy
  const availableMedIds = passedMedIds
    ? passedMedIds.filter((id: string) => {
        const stock = pharmacy?.medications.find((m) => m.medicationId === id);
        return stock?.available === true;
      })
    : [];

  const [selectedMeds, setSelectedMeds] = useState<
    { medicationId: string; quantity: number }[]
  >(
    availableMedIds.length > 0
      ? availableMedIds.map((id: string) => ({ medicationId: id, quantity: 1 }))
      : []
  );
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!pharmacy) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[#6B7280]">Pharmacie introuvable</p>
      </div>
    );
  }

  const getStockInfo = (medId: string) => {
    const stock = pharmacy.medications.find((m) => m.medicationId === medId);
    if (!stock || !stock.available)
      return { label: "Non disponible", color: "#DC2626", icon: XCircle, available: false };
    return { label: "Disponible", color: "#16A34A", icon: CheckCircle2, available: true };
  };

  const updateQuantity = (medId: string, delta: number) => {
    setSelectedMeds((prev) =>
      prev
        .map((m) =>
          m.medicationId === medId
            ? { ...m, quantity: Math.max(0, m.quantity + delta) }
            : m
        )
        .filter((m) => m.quantity > 0)
    );
  };

  const addMedication = (medId: string) => {
    if (selectedMeds.some((m) => m.medicationId === medId)) return;
    setSelectedMeds((prev) => [...prev, { medicationId: medId, quantity: 1 }]);
  };

  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 1);
  deadline.setHours(18, 0, 0, 0);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 1500));

    const newReservation: Reservation = {
      id: `res-${Date.now()}`,
      pharmacyId: pharmacy.id,
      medications: selectedMeds,
      status: "pending",
      createdAt: new Date().toISOString(),
      deadline: deadline.toISOString(),
      statusHistory: [
        { status: "pending", date: new Date().toISOString() },
      ],
      hasOrdonnance: hasScannedOrdonnance,
    };

    addReservation(newReservation);
    setIsSubmitting(false);
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#F8FFFE] flex flex-col items-center justify-center px-8">
        <div className="w-20 h-20 bg-[#DCFCE7] rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 size={40} className="text-[#16A34A]" />
        </div>
        <h2 className="text-[#111827] text-center mb-2">Réservation envoyée</h2>
        <p className="text-[#6B7280] text-center text-[15px] mb-2">
          En attente de validation par la pharmacie
        </p>
        <p className="text-[#9CA3AF] text-center text-[13px] mb-8">
          Sous réserve de validation par la pharmacie.
        </p>

        <div className="bg-white rounded-2xl p-4 border border-[#E5E7EB] w-full mb-6">
          <div className="flex items-center gap-2 mb-2">
            <MapPin size={14} className="text-[#0EA5A4]" />
            <span className="text-[#374151] text-[14px]">
              {pharmacy.name}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[#6B7280] text-[13px]">
            <Clock size={13} />
            <span>
              Retrait avant le{" "}
              {deadline.toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "long",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
          {hasScannedOrdonnance && (
            <div className="flex items-center gap-2 text-[#2563EB] text-[13px] mt-2">
              <FileText size={13} />
              <span>Ordonnance jointe automatiquement</span>
            </div>
          )}
        </div>

        <button
          onClick={() => navigate("/history")}
          className="w-full bg-[#0EA5A4] text-white py-4 rounded-xl flex items-center justify-center gap-2 active:bg-[#0B8C8B] transition-colors mb-3"
        >
          Voir mes réservations
        </button>
        <button
          onClick={() => navigate("/home")}
          className="w-full border border-[#E5E7EB] text-[#374151] py-3.5 rounded-xl active:bg-[#F3F4F6] transition-colors"
        >
          Retour à l'accueil
        </button>
      </div>
    );
  }

  // Available pharmacy medications not yet selected (only available ones)
  const availableMeds = pharmacy.medications
    .filter(
      (pm) =>
        pm.available &&
        !selectedMeds.some((sm) => sm.medicationId === pm.medicationId)
    )
    .map((pm) => medications.find((m) => m.id === pm.medicationId))
    .filter(Boolean);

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
          <div>
            <h3 className="text-[#111827]">Créer une réservation</h3>
            <p className="text-[#6B7280] text-[13px]">{pharmacy.name}</p>
          </div>
        </div>
      </div>

      <div className="px-5 pt-4 pb-28">
        {/* Pharmacy info */}
        <div className="bg-white rounded-2xl p-4 border border-[#E5E7EB] shadow-sm mb-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-[#F0FDFA] rounded-xl flex items-center justify-center flex-shrink-0">
              <MapPin size={18} className="text-[#0EA5A4]" />
            </div>
            <div>
              <h4 className="text-[#111827] text-[15px]">{pharmacy.name}</h4>
              <p className="text-[#6B7280] text-[13px] mt-0.5">
                {pharmacy.address}
              </p>
              <div className="flex items-center gap-3 mt-2">
                <span
                  className={`inline-flex items-center gap-1 text-[12px] ${
                    pharmacy.openNow ? "text-[#16A34A]" : "text-[#DC2626]"
                  }`}
                >
                  <Clock size={12} />
                  {pharmacy.openNow ? "Ouvert" : "Fermé"} — {pharmacy.hours}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Ordonnance auto-attached info */}
        {hasScannedOrdonnance && (
          <div className="bg-[#DBEAFE] rounded-2xl p-4 flex gap-3 mb-5">
            <FileText size={18} className="text-[#2563EB] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-[#1D4ED8] text-[14px] mb-0.5">
                Ordonnance jointe
              </p>
              <p className="text-[#374151] text-[13px]">
                L'ordonnance scannée sera automatiquement jointe à cette réservation.
              </p>
            </div>
          </div>
        )}

        {/* Selected Medications */}
        <h4 className="text-[#111827] mb-3">Médicaments sélectionnés</h4>

        {selectedMeds.length === 0 ? (
          <div className="bg-[#F3F4F6] rounded-2xl p-6 text-center mb-4">
            <Pill size={24} className="text-[#9CA3AF] mx-auto mb-2" />
            <p className="text-[#6B7280] text-[14px]">
              Aucun médicament sélectionné
            </p>
          </div>
        ) : (
          <div className="space-y-2 mb-4">
            {selectedMeds.map((sm) => {
              const med = medications.find((m) => m.id === sm.medicationId);
              const stock = getStockInfo(sm.medicationId);
              const StockIcon = stock.icon;
              if (!med) return null;
              return (
                <div
                  key={sm.medicationId}
                  className="bg-white rounded-2xl p-4 border border-[#E5E7EB] shadow-sm"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-[#111827] text-[14px]">{med.name}</p>
                      <p className="text-[#6B7280] text-[12px]">
                        {med.dci} — {med.dosage}
                      </p>
                    </div>
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px]"
                      style={{
                        backgroundColor: `${stock.color}15`,
                        color: stock.color,
                      }}
                    >
                      <StockIcon size={11} />
                      {stock.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[#6B7280] text-[13px]">Quantité</span>
                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        onClick={() => updateQuantity(sm.medicationId, -1)}
                        className="w-8 h-8 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] active:bg-[#F3F4F6] transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center text-[#111827]">
                        {sm.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(sm.medicationId, 1)}
                        className="w-8 h-8 rounded-lg border border-[#0EA5A4]/30 bg-[#F0FDFA] flex items-center justify-center text-[#0EA5A4] active:bg-[#CCFBF1] transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add more medications */}
        {availableMeds.length > 0 && (
          <div className="mb-5">
            <p className="text-[#6B7280] text-[13px] mb-2">
              Ajouter un médicament disponible
            </p>
            <div className="flex flex-wrap gap-2">
              {availableMeds.slice(0, 5).map((med) => (
                <button
                  key={med!.id}
                  onClick={() => addMedication(med!.id)}
                  className="bg-white border border-[#E5E7EB] rounded-full px-3 py-1.5 text-[#374151] text-[13px] flex items-center gap-1 active:bg-[#F3F4F6] transition-colors"
                >
                  <Plus size={12} />
                  {med!.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Deadline info */}
        <div className="bg-[#EFF6FF] rounded-2xl p-4 flex gap-3 mb-5">
          <Info size={18} className="text-[#2563EB] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-[#1D4ED8] text-[14px] mb-0.5">
              Délai de récupération
            </p>
            <p className="text-[#374151] text-[13px]">
              Retrait avant le{" "}
              <strong>
                {deadline.toLocaleDateString("fr-FR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}{" "}
                à 18h00
              </strong>
            </p>
          </div>
        </div>

        {/* Warning */}
        <div className="bg-[#FEF3C7] rounded-2xl p-4 flex gap-3 mb-6">
          <AlertTriangle
            size={18}
            className="text-[#D97706] flex-shrink-0 mt-0.5"
          />
          <p className="text-[#92400E] text-[13px] leading-relaxed">
            Sous réserve de validation par la pharmacie. La réservation ne
            constitue pas un achat garanti.
          </p>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="fixed bottom-20 md:bottom-0 left-0 md:left-60 right-0 bg-white border-t border-[#E5E7EB] px-5 py-4 z-40">
        <div className="max-w-3xl mx-auto">
          {showConfirm ? (
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 border border-[#E5E7EB] text-[#374151] py-3.5 rounded-xl active:bg-[#F3F4F6] transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 bg-[#0EA5A4] text-white py-3.5 rounded-xl flex items-center justify-center gap-2 active:bg-[#0B8C8B] disabled:opacity-60 transition-all"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  "Confirmer"
                )}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowConfirm(true)}
              disabled={selectedMeds.length === 0}
              className="w-full bg-[#0EA5A4] text-white py-4 rounded-xl flex items-center justify-center gap-2 active:bg-[#0B8C8B] disabled:opacity-50 transition-all"
            >
              Envoyer la réservation
              <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}