import { useState } from "react";
import { useNavigate } from "react-router";
import {
  ChevronLeft,
  MessageSquareWarning,
  ChevronDown,
  CheckCircle2,
  Send,
  AlertTriangle,
} from "lucide-react";

const claimTypes = [
  { value: "pharmacie", label: "Problème avec une pharmacie" },
  { value: "medicament", label: "Médicament incorrect ou manquant" },
  { value: "reservation", label: "Problème de réservation" },
  { value: "livraison", label: "Retard ou problème de livraison" },
  { value: "facturation", label: "Erreur de facturation" },
  { value: "appli", label: "Bug ou dysfonctionnement de l'application" },
  { value: "confidentialite", label: "Problème de confidentialité / données" },
  { value: "autre", label: "Autre" },
];

type Status = "idle" | "submitting" | "success" | "error";

export function SubmitClaimPage() {
  const navigate = useNavigate();
  const [claimType, setClaimType] = useState("");
  const [claimText, setClaimText] = useState("");
  const [selectOpen, setSelectOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<{ type?: string; text?: string }>({});

  const selectedLabel = claimTypes.find((t) => t.value === claimType)?.label;

  const validate = () => {
    const newErrors: { type?: string; text?: string } = {};
    if (!claimType) newErrors.type = "Veuillez sélectionner un type de réclamation.";
    if (!claimText.trim()) newErrors.text = "Veuillez décrire votre réclamation.";
    else if (claimText.trim().length < 20)
      newErrors.text = "La description doit contenir au moins 20 caractères.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus("submitting");
    // Simulate API call
    setTimeout(() => {
      setStatus("success");
    }, 1400);
  };

  if (status === "success") {
    return (
      <div className="min-h-screen bg-[#F8FFFE] flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-[#E5E7EB] px-5 pt-6 pb-4 sticky top-0 z-10">
          <div className="flex items-center gap-3 mb-1">
            <button
              onClick={() => navigate("/help")}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#F3F4F6] active:bg-[#E5E7EB] transition-colors"
            >
              <ChevronLeft size={20} className="text-[#374151]" />
            </button>
            <h2 className="text-[#111827]">Faire une réclamation</h2>
          </div>
        </div>

        {/* Success State */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-4">
          <div className="w-20 h-20 rounded-full bg-[#F0FDFA] flex items-center justify-center mb-2">
            <CheckCircle2 size={44} className="text-[#0EA5A4]" />
          </div>
          <h3 className="text-[#111827] text-[20px]">Réclamation envoyée</h3>
          <p className="text-[#6B7280] text-[14px] leading-relaxed max-w-xs">
            Votre réclamation a bien été enregistrée. Notre équipe vous répondra dans les{" "}
            <span className="text-[#0EA5A4]">48 heures ouvrées</span>.
          </p>
          <div className="bg-[#FFF7ED] border border-[#FDE68A] rounded-xl px-4 py-3 mt-2 text-left max-w-xs w-full">
            <p className="text-[#92400E] text-[12px]">
              Un email de confirmation vous a été envoyé à votre adresse enregistrée.
            </p>
          </div>
          <button
            onClick={() => navigate("/help")}
            className="mt-6 w-full max-w-xs bg-[#0EA5A4] text-white rounded-xl py-3.5 text-[15px] active:bg-[#0B8C8B] transition-colors"
          >
            Retour au centre d'aide
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FFFE]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E7EB] px-5 pt-6 pb-4 sticky top-0 z-10">
        <div className="flex items-center gap-3 mb-1">
          <button
            onClick={() => navigate("/help")}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#F3F4F6] active:bg-[#E5E7EB] transition-colors"
          >
            <ChevronLeft size={20} className="text-[#374151]" />
          </button>
          <h2 className="text-[#111827]">Faire une réclamation</h2>
        </div>
      </div>

      <div className="px-5 pt-5 pb-10">
        {/* Banner */}
        <div className="bg-[#FFF7ED] border border-[#FDE68A] rounded-2xl p-4 mb-6 flex gap-3 items-start">
          <AlertTriangle size={18} className="text-[#D97706] flex-shrink-0 mt-0.5" />
          <p className="text-[#92400E] text-[13px] leading-relaxed">
            Décrivez votre problème avec précision. Notre équipe traitera votre réclamation dans les{" "}
            <span className="font-medium">48h ouvrées</span>.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Type de réclamation */}
          <div>
            <label className="block text-[#374151] text-[13px] mb-1.5">
              Type de réclamation <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setSelectOpen((v) => !v)}
                className={`w-full flex items-center justify-between bg-white border rounded-xl px-4 py-3 text-left text-[14px] transition-colors ${
                  errors.type
                    ? "border-red-400 focus:border-red-500"
                    : selectOpen
                    ? "border-[#0EA5A4] ring-2 ring-[#0EA5A4]/20"
                    : "border-[#E5E7EB] hover:border-[#D1D5DB]"
                }`}
              >
                <span className={selectedLabel ? "text-[#111827]" : "text-[#9CA3AF]"}>
                  {selectedLabel ?? "Sélectionnez un type…"}
                </span>
                <ChevronDown
                  size={16}
                  className={`text-[#9CA3AF] transition-transform ${selectOpen ? "rotate-180" : ""}`}
                />
              </button>

              {selectOpen && (
                <div className="absolute z-20 top-full left-0 right-0 mt-1.5 bg-white border border-[#E5E7EB] rounded-xl shadow-lg overflow-hidden">
                  {claimTypes.map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => {
                        setClaimType(type.value);
                        setSelectOpen(false);
                        setErrors((e) => ({ ...e, type: undefined }));
                      }}
                      className={`w-full flex items-center gap-2.5 px-4 py-3 text-left text-[14px] hover:bg-[#F0FDFA] transition-colors border-b border-[#F3F4F6] last:border-0 ${
                        claimType === type.value
                          ? "text-[#0EA5A4] bg-[#F0FDFA]"
                          : "text-[#374151]"
                      }`}
                    >
                      {claimType === type.value && (
                        <CheckCircle2 size={14} className="text-[#0EA5A4] flex-shrink-0" />
                      )}
                      <span className={claimType === type.value ? "" : "pl-[22px]"}>
                        {type.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {errors.type && (
              <p className="text-red-500 text-[12px] mt-1">{errors.type}</p>
            )}
          </div>

          {/* Texte de réclamation */}
          <div>
            <label className="block text-[#374151] text-[13px] mb-1.5">
              Description de la réclamation <span className="text-red-500">*</span>
            </label>
            <textarea
              value={claimText}
              onChange={(e) => {
                setClaimText(e.target.value);
                if (errors.text) setErrors((err) => ({ ...err, text: undefined }));
              }}
              rows={6}
              placeholder="Décrivez votre problème en détail : date de l'incident, nom de la pharmacie concernée, ce qui s'est passé…"
              className={`w-full bg-white border rounded-xl px-4 py-3 text-[14px] text-[#111827] placeholder-[#9CA3AF] resize-none outline-none transition-colors ${
                errors.text
                  ? "border-red-400 focus:border-red-500"
                  : "border-[#E5E7EB] focus:border-[#0EA5A4] focus:ring-2 focus:ring-[#0EA5A4]/20"
              }`}
            />
            <div className="flex items-center justify-between mt-1">
              {errors.text ? (
                <p className="text-red-500 text-[12px]">{errors.text}</p>
              ) : (
                <span />
              )}
              <span
                className={`text-[12px] ml-auto ${
                  claimText.length < 20 ? "text-[#9CA3AF]" : "text-[#0EA5A4]"
                }`}
              >
                {claimText.length} / 1000
              </span>
            </div>
          </div>

          {/* Notice */}
          <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl px-4 py-3 flex gap-2.5 items-start">
            <MessageSquareWarning size={16} className="text-[#6B7280] flex-shrink-0 mt-0.5" />
            <p className="text-[#6B7280] text-[12px] leading-relaxed">
              Vos données sont traitées conformément à notre politique de confidentialité.
              La réclamation sera transmise à notre équipe qualité et à la pharmacie concernée si nécessaire.
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full flex items-center justify-center gap-2 bg-[#0EA5A4] text-white rounded-xl py-3.5 text-[15px] active:bg-[#0B8C8B] transition-colors disabled:opacity-60 mt-2"
          >
            {status === "submitting" ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Envoi en cours…
              </>
            ) : (
              <>
                <Send size={16} />
                Envoyer la réclamation
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
