import { useNavigate } from "react-router";
import { useState } from "react";
import { ChevronLeft, User, Mail, Phone, Calendar, MapPin } from "lucide-react";
import { useAppContext } from "../context/app-context";

export function EditPersonalInfoPage() {
  const navigate = useNavigate();
  const { userName } = useAppContext();

  // Initialize form state
  const [formData, setFormData] = useState({
    firstName: userName.split(" ")[0] || "",
    lastName: userName.split(" ")[1] || "",
    email: "sarah.martin@email.com",
    phone: "+33 6 12 34 56 78",
    birthDate: "1990-03-15",
    address: "12 Rue de la Santé",
    city: "Paris",
    postalCode: "75014",
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      navigate("/profile");
    }, 800);
  };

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
          <h2 className="text-[#111827]">Modifier Informations Personnelles</h2>
        </div>
      </div>

      {/* Form */}
      <div className="px-5 pt-4 pb-8">
        {/* Identity Section */}
        <div className="mb-5">
          <p className="text-[#6B7280] text-[12px] mb-2 uppercase tracking-wider">
            Identité
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-4 space-y-4">
            <div>
              <label className="block text-[#374151] text-[12px] mb-1.5">
                Prénom
              </label>
              <div className="flex items-center gap-3 px-3 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus-within:border-[#0EA5A4] focus-within:bg-white transition-colors">
                <User size={16} className="text-[#6B7280]" />
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleChange("firstName", e.target.value)}
                  className="flex-1 bg-transparent text-[#111827] text-[14px] outline-none placeholder:text-[#9CA3AF]"
                  placeholder="Votre prénom"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#374151] text-[12px] mb-1.5">
                Nom
              </label>
              <div className="flex items-center gap-3 px-3 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus-within:border-[#0EA5A4] focus-within:bg-white transition-colors">
                <User size={16} className="text-[#6B7280]" />
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleChange("lastName", e.target.value)}
                  className="flex-1 bg-transparent text-[#111827] text-[14px] outline-none placeholder:text-[#9CA3AF]"
                  placeholder="Votre nom"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#374151] text-[12px] mb-1.5">
                Date de naissance
              </label>
              <div className="flex items-center gap-3 px-3 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus-within:border-[#0EA5A4] focus-within:bg-white transition-colors">
                <Calendar size={16} className="text-[#6B7280]" />
                <input
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => handleChange("birthDate", e.target.value)}
                  className="flex-1 bg-transparent text-[#111827] text-[14px] outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="mb-5">
          <p className="text-[#6B7280] text-[12px] mb-2 uppercase tracking-wider">
            Contact
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-4 space-y-4">
            <div>
              <label className="block text-[#374151] text-[12px] mb-1.5">
                Email
              </label>
              <div className="flex items-center gap-3 px-3 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus-within:border-[#0EA5A4] focus-within:bg-white transition-colors">
                <Mail size={16} className="text-[#6B7280]" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="flex-1 bg-transparent text-[#111827] text-[14px] outline-none placeholder:text-[#9CA3AF]"
                  placeholder="votre@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#374151] text-[12px] mb-1.5">
                Téléphone
              </label>
              <div className="flex items-center gap-3 px-3 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus-within:border-[#0EA5A4] focus-within:bg-white transition-colors">
                <Phone size={16} className="text-[#6B7280]" />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className="flex-1 bg-transparent text-[#111827] text-[14px] outline-none placeholder:text-[#9CA3AF]"
                  placeholder="+33 6 00 00 00 00"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Address Section */}
        <div className="mb-5">
          <p className="text-[#6B7280] text-[12px] mb-2 uppercase tracking-wider">
            Adresse
          </p>
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-4 space-y-4">
            <div>
              <label className="block text-[#374151] text-[12px] mb-1.5">
                Rue
              </label>
              <div className="flex items-center gap-3 px-3 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus-within:border-[#0EA5A4] focus-within:bg-white transition-colors">
                <MapPin size={16} className="text-[#6B7280]" />
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  className="flex-1 bg-transparent text-[#111827] text-[14px] outline-none placeholder:text-[#9CA3AF]"
                  placeholder="Numéro et rue"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#374151] text-[12px] mb-1.5">
                  Code postal
                </label>
                <div className="px-3 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus-within:border-[#0EA5A4] focus-within:bg-white transition-colors">
                  <input
                    type="text"
                    value={formData.postalCode}
                    onChange={(e) => handleChange("postalCode", e.target.value)}
                    className="w-full bg-transparent text-[#111827] text-[14px] outline-none placeholder:text-[#9CA3AF]"
                    placeholder="75000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#374151] text-[12px] mb-1.5">
                  Ville
                </label>
                <div className="px-3 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl focus-within:border-[#0EA5A4] focus-within:bg-white transition-colors">
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => handleChange("city", e.target.value)}
                    className="w-full bg-transparent text-[#111827] text-[14px] outline-none placeholder:text-[#9CA3AF]"
                    placeholder="Paris"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 mt-6">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`w-full py-3.5 rounded-xl transition-all ${
              isSaving
                ? "bg-[#0B8C8B] text-white/70"
                : "bg-[#0EA5A4] text-white hover:bg-[#0B8C8B] active:scale-[0.98]"
            }`}
          >
            {isSaving ? "Enregistrement..." : "Enregistrer les modifications"}
          </button>
          <button
            onClick={() => navigate("/profile")}
            className="w-full py-3.5 rounded-xl bg-white border border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB] active:scale-[0.98] transition-all"
          >
            Annuler
          </button>
        </div>

        {/* Info Notice */}
        <div className="mt-4 p-4 bg-[#EFF6FF] border border-[#DBEAFE] rounded-xl">
          <p className="text-[#2563EB] text-[12px] leading-relaxed">
            <strong>Protection des données :</strong> Vos informations
            personnelles sont cryptées et sécurisées conformément au RGPD.
          </p>
        </div>
      </div>
    </div>
  );
}