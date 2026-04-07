import { useNavigate } from "react-router";
import {
  ChevronLeft,
  ChevronRight,
  MessageSquareWarning,
  MessageCircleQuestion,
  FileText,
  Phone,
  Mail,
  BookOpen,
  AlertCircle,
} from "lucide-react";

const helpTopics = [
  {
    label: "Comment réserver un médicament ?",
    icon: BookOpen,
    color: "#0EA5A4",
  },
  {
    label: "Annuler ou modifier une réservation",
    icon: FileText,
    color: "#2563EB",
  },
  {
    label: "Médicament introuvable",
    icon: AlertCircle,
    color: "#D97706",
  },
  {
    label: "Problème avec une pharmacie",
    icon: MessageCircleQuestion,
    color: "#6B7280",
  },
];

export function HelpCenterPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F8FFFE]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E7EB] px-5 pt-6 pb-4 sticky top-0 z-10">
        <div className="flex items-center gap-3 mb-1">
          <button
            onClick={() => navigate("/profile")}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#F3F4F6] active:bg-[#E5E7EB] transition-colors"
          >
            <ChevronLeft size={20} className="text-[#374151]" />
          </button>
          <h2 className="text-[#111827]">Centre d'aide</h2>
        </div>
      </div>

      <div className="px-5 pt-5 pb-10">
        {/* Banner */}
        <div className="bg-gradient-to-br from-[#0EA5A4] to-[#0B8C8B] rounded-2xl p-5 mb-6 text-white">
          <p className="text-[13px] opacity-90 mb-1">Besoin d'assistance ?</p>
          <p className="text-[15px] opacity-80 leading-relaxed">
            Consultez nos rubriques d'aide ou contactez notre équipe directement.
          </p>
        </div>

        {/* FAQ Section */}
        <div className="mb-6">
          <p className="text-[#6B7280] text-[12px] mb-2 uppercase tracking-wider">
            Questions fréquentes
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
            {helpTopics.map((topic, i) => {
              const Icon = topic.icon;
              return (
                <button
                  key={topic.label}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[#F9FAFB] active:bg-[#F3F4F6] transition-colors ${
                    i < helpTopics.length - 1 ? "border-b border-[#F3F4F6]" : ""
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${topic.color}15` }}
                  >
                    <Icon size={16} style={{ color: topic.color }} />
                  </div>
                  <span className="flex-1 text-[#374151] text-[14px]">
                    {topic.label}
                  </span>
                  <ChevronRight size={16} className="text-[#D1D5DB]" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Réclamation Section */}
        <div className="mb-6">
          <p className="text-[#6B7280] text-[12px] mb-2 uppercase tracking-wider">
            Réclamation
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
            <button
              onClick={() => navigate("/help/submit-claim")}
              className="w-full flex items-center gap-3 px-4 py-4 text-left hover:bg-[#FFF7ED] active:bg-[#FEF3C7] transition-colors"
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-[#FEF3C7]">
                <MessageSquareWarning size={16} className="text-[#D97706]" />
              </div>
              <div className="flex-1">
                <span className="block text-[#374151] text-[14px]">
                  Faire une réclamation
                </span>
                <span className="text-[#9CA3AF] text-[12px]">
                  Signalez un problème ou exprimez votre insatisfaction
                </span>
              </div>
              <ChevronRight size={16} className="text-[#D1D5DB]" />
            </button>
          </div>
        </div>

        {/* Contact Section */}
        <div>
          <p className="text-[#6B7280] text-[12px] mb-2 uppercase tracking-wider">
            Nous contacter
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
            <button className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[#F9FAFB] active:bg-[#F3F4F6] transition-colors border-b border-[#F3F4F6]">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-[#EFF6FF]">
                <Phone size={16} className="text-[#2563EB]" />
              </div>
              <div className="flex-1">
                <span className="block text-[#374151] text-[14px]">Téléphone</span>
                <span className="text-[#9CA3AF] text-[12px]">Lun–Ven, 9h–18h</span>
              </div>
              <span className="text-[#0EA5A4] text-[13px]">+33 1 23 45 67 89</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[#F9FAFB] active:bg-[#F3F4F6] transition-colors">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-[#F0FDFA]">
                <Mail size={16} className="text-[#0EA5A4]" />
              </div>
              <div className="flex-1">
                <span className="block text-[#374151] text-[14px]">Email</span>
                <span className="text-[#9CA3AF] text-[12px]">Réponse sous 48h</span>
              </div>
              <span className="text-[#0EA5A4] text-[13px]">support@pharmalink.fr</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
