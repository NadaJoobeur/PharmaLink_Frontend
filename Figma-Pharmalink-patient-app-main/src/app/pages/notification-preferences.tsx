import { useState } from "react";
import { useNavigate } from "react-router";
import {
  ChevronLeft,
  Bell,
  BellOff,
  CheckCircle2,
  XCircle,
  ShieldCheck,
} from "lucide-react";

type Status = "idle" | "loading" | "granted" | "denied" | "unavailable";

export function NotificationPreferencesPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>("idle");

  const requestPermission = async () => {
    if (!("Notification" in window)) {
      setStatus("unavailable");
      return;
    }

    setStatus("loading");

    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        setStatus("granted");
      } else {
        setStatus("denied");
      }
    } catch {
      setStatus("denied");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FFFE]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E7EB] px-5 pt-6 pb-4 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/profile")}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#F3F4F6] active:bg-[#E5E7EB] transition-colors"
          >
            <ChevronLeft size={20} className="text-[#374151]" />
          </button>
          <h2 className="text-[#111827]">Permission de Notifications</h2>
        </div>
      </div>

      <div className="px-5 pt-8 pb-10 flex flex-col items-center">

        {/* === IDLE === */}
        {status === "idle" && (
          <>
            {/* Illustration */}
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#D97706]/20 to-[#F59E0B]/10 flex items-center justify-center mb-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#D97706]/30 to-[#F59E0B]/20 flex items-center justify-center">
                <Bell size={38} className="text-[#D97706]" />
              </div>
            </div>

            <h3 className="text-[#111827] text-center mb-2">
              Activer les notifications
            </h3>
            <p className="text-[#6B7280] text-[14px] text-center leading-relaxed mb-8 max-w-xs">
              PharmaLink a besoin d'envoyer des notifications pour vous alerter en temps réel dès qu'un médicament recherché est disponible près de vous.
            </p>

            {/* Privacy note */}
            <div className="w-full max-w-xs bg-[#F0FDFA] border border-[#99F6E4] rounded-2xl p-4 flex gap-3 items-start mb-8">
              <ShieldCheck size={18} className="text-[#0EA5A4] flex-shrink-0 mt-0.5" />
              <p className="text-[#0B8C8B] text-[13px] leading-relaxed">
                Vous pouvez désactiver les notifications à tout moment depuis les paramètres de votre navigateur.
              </p>
            </div>

            <button
              onClick={requestPermission}
              className="w-full max-w-xs flex items-center justify-center gap-2 bg-[#0EA5A4] text-white rounded-xl py-3.5 text-[15px] active:bg-[#0B8C8B] transition-colors mb-3"
            >
              <Bell size={16} />
              Autoriser les notifications
            </button>
            <button
              onClick={() => navigate("/profile")}
              className="w-full max-w-xs py-3 text-[#6B7280] text-[14px] rounded-xl hover:bg-[#F3F4F6] transition-colors"
            >
              Plus tard
            </button>
          </>
        )}

        {/* === LOADING === */}
        {status === "loading" && (
          <div className="flex flex-col items-center gap-5 mt-16">
            <div className="w-20 h-20 rounded-full bg-[#F0FDFA] flex items-center justify-center">
              <span className="w-10 h-10 border-4 border-[#0EA5A4] border-t-transparent rounded-full animate-spin block" />
            </div>
            <p className="text-[#374151] text-[15px]">En attente de votre réponse…</p>
            <p className="text-[#9CA3AF] text-[13px] text-center max-w-xs">
              Veuillez accepter la demande d'autorisation qui s'affiche dans votre navigateur.
            </p>
          </div>
        )}

        {/* === GRANTED === */}
        {status === "granted" && (
          <>
            <div className="w-28 h-28 rounded-full bg-[#F0FDFA] flex items-center justify-center mb-6">
              <CheckCircle2 size={52} className="text-[#0EA5A4]" />
            </div>
            <h3 className="text-[#111827] text-center mb-2">Notifications activées</h3>
            <p className="text-[#6B7280] text-[14px] text-center mb-6 max-w-xs leading-relaxed">
              Vous recevrez désormais des alertes en temps réel pour la disponibilité de vos médicaments et vos réservations.
            </p>

            {/* Confirmation card */}
            <div className="w-full max-w-xs bg-white border border-[#E5E7EB] rounded-2xl px-4 py-4 flex gap-3 items-start shadow-sm mb-8">
              <div className="w-9 h-9 rounded-lg bg-[#F0FDFA] flex items-center justify-center flex-shrink-0">
                <Bell size={16} className="text-[#0EA5A4]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[#9CA3AF] text-[11px] uppercase tracking-wider mb-0.5">
                  Statut des notifications
                </p>
                <p className="text-[#111827] text-[13px] leading-snug">
                  Activées pour PharmaLink
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate("/profile")}
              className="w-full max-w-xs bg-[#0EA5A4] text-white rounded-xl py-3.5 text-[15px] active:bg-[#0B8C8B] transition-colors"
            >
              Confirmer et enregistrer
            </button>
          </>
        )}

        {/* === DENIED === */}
        {status === "denied" && (
          <>
            <div className="w-28 h-28 rounded-full bg-[#FEF2F2] flex items-center justify-center mb-6">
              <XCircle size={52} className="text-[#DC2626]" />
            </div>
            <h3 className="text-[#111827] text-center mb-2">Permission refusée</h3>
            <p className="text-[#6B7280] text-[14px] text-center mb-6 max-w-xs leading-relaxed">
              Vous avez refusé les notifications. Pour les activer, modifiez les autorisations dans les paramètres de votre navigateur.
            </p>

            <div className="w-full max-w-xs bg-[#FFF7ED] border border-[#FDE68A] rounded-2xl p-4 mb-8">
              <p className="text-[#92400E] text-[13px] leading-relaxed">
                <span className="font-medium">Comment autoriser ?</span> Dans votre navigateur, cliquez sur l'icône 🔒 dans la barre d'adresse → Autorisations du site → Notifications → Autoriser.
              </p>
            </div>

            <button
              onClick={() => setStatus("idle")}
              className="w-full max-w-xs bg-[#0EA5A4] text-white rounded-xl py-3.5 text-[15px] active:bg-[#0B8C8B] transition-colors mb-3"
            >
              Réessayer
            </button>
            <button
              onClick={() => navigate("/profile")}
              className="w-full max-w-xs py-3 text-[#6B7280] text-[14px] rounded-xl hover:bg-[#F3F4F6] transition-colors"
            >
              Retour au profil
            </button>
          </>
        )}

        {/* === UNAVAILABLE === */}
        {status === "unavailable" && (
          <>
            <div className="w-28 h-28 rounded-full bg-[#F3F4F6] flex items-center justify-center mb-6">
              <BellOff size={52} className="text-[#9CA3AF]" />
            </div>
            <h3 className="text-[#111827] text-center mb-2">Notifications indisponibles</h3>
            <p className="text-[#6B7280] text-[14px] text-center mb-8 max-w-xs leading-relaxed">
              Votre navigateur ne prend pas en charge les notifications web. Essayez avec un navigateur récent (Chrome, Firefox, Edge).
            </p>
            <button
              onClick={() => navigate("/profile")}
              className="w-full max-w-xs py-3 text-[#6B7280] text-[14px] rounded-xl hover:bg-[#F3F4F6] transition-colors"
            >
              Retour au profil
            </button>
          </>
        )}

      </div>
    </div>
  );
}