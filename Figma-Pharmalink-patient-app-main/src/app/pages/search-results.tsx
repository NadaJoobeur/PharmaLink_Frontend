import { useState, useMemo } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Phone,
  CheckCircle2,
  XCircle,
  ChevronRight,
  SlidersHorizontal,
  Map,
  List,
} from "lucide-react";
import { useAppContext } from "../context/app-context";
import { pharmacies, medications } from "../data/mock-data";
import { PharmacyMap } from "../components/pharmacy-map";

export function SearchResultsPage() {
  const navigate = useNavigate();
  const { selectedMedications, searchQuery } = useAppContext();
  const [radius, setRadius] = useState(5);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const selectedMeds = medications.filter((m) =>
    selectedMedications.includes(m.id)
  );

  const isMedAvailable = (pharmacyId: string, medId: string) => {
    const pharmacy = pharmacies.find((p) => p.id === pharmacyId);
    const stock = pharmacy?.medications.find((m) => m.medicationId === medId);
    return stock?.available === true;
  };

  const filteredPharmacies = useMemo(() => {
    let results = pharmacies.filter((p) => p.distanceKm <= radius);
    if (onlyOpen) results = results.filter((p) => p.openNow);
    if (selectedMedications.length > 0) {
      results = results.filter((p) =>
        selectedMedications.some((medId) =>
          p.medications.some((pm) => pm.medicationId === medId && pm.available)
        )
      );
    }
    return results.sort((a, b) => a.distanceKm - b.distanceKm);
  }, [radius, onlyOpen, selectedMedications]);

  const handleSelectPharmacy = (pharmacyId: string, availableMedIds: string[]) => {
    navigate(`/reserve/${pharmacyId}`, {
      state: { medicationIds: availableMedIds },
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FFFE]">
      {/* Header with filters */}
      <div className="bg-white border-b border-[#E5E7EB] px-4 pt-4 pb-3 sticky top-14 md:top-0 z-10">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 text-[#374151] hover:bg-[#F3F4F6] rounded-xl transition-colors"
          >
            <ArrowLeft size={22} />
          </button>
          <div className="flex-1">
            <h3 className="text-[#111827]">Pharmacies proches</h3>
            <p className="text-[#6B7280] text-[13px]">
              {selectedMeds.length > 0
                ? selectedMeds.map((m) => m.name).join(", ")
                : "Tous les medicaments"}
            </p>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2.5 rounded-xl border transition-colors ${
              showFilters
                ? "bg-[#F0FDFA] border-[#0EA5A4] text-[#0EA5A4]"
                : "bg-white border-[#E5E7EB] text-[#374151]"
            }`}
          >
            <SlidersHorizontal size={18} />
          </button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="pb-2 space-y-3">
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[#6B7280] text-[12px]">Rayon de recherche</p>
                <span className="text-[#0EA5A4] text-[13px]">{radius} km</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full h-2 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #0EA5A4 0%, #0EA5A4 ${((radius - 1) / 9) * 100}%, #E5E7EB ${((radius - 1) / 9) * 100}%, #E5E7EB 100%)`,
                  accentColor: "#0EA5A4",
                }}
              />
              <div className="flex justify-between mt-1">
                <span className="text-[#9CA3AF] text-[11px]">1 km</span>
                <span className="text-[#9CA3AF] text-[11px]">10 km</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setOnlyOpen(!onlyOpen)}
                className={`px-3.5 py-1.5 rounded-full text-[13px] border transition-colors ${
                  onlyOpen
                    ? "bg-[#DCFCE7] border-[#16A34A]/30 text-[#16A34A]"
                    : "bg-white border-[#E5E7EB] text-[#374151]"
                }`}
              >
                Ouvertes maintenant
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Map */}
      <div className="pt-4 pb-2 px-4">
        <PharmacyMap
          pharmacies={filteredPharmacies}
          medications={medications}
          selectedMedications={selectedMedications}
          onSelectPharmacy={handleSelectPharmacy}
        />
      </div>

      {/* Pharmacy List */}
      <div className="px-5 pt-3 pb-6">
        <div className="flex items-center gap-2 mb-3">
          <List size={14} className="text-[#9CA3AF]" />
          <p className="text-[#6B7280] text-[13px]">
            {filteredPharmacies.length} pharmacie
            {filteredPharmacies.length > 1 ? "s" : ""} trouvee
            {filteredPharmacies.length > 1 ? "s" : ""}
          </p>
        </div>

        {filteredPharmacies.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-[#F3F4F6] rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin size={28} className="text-[#9CA3AF]" />
            </div>
            <p className="text-[#374151] mb-1">Aucune pharmacie trouvee</p>
            <p className="text-[#6B7280] text-[14px]">
              Essayez d'elargir le rayon de recherche
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredPharmacies.map((pharmacy) => {
              const availableMedsHere = selectedMedications.filter((medId) =>
                isMedAvailable(pharmacy.id, medId)
              );

              return (
                <button
                  key={pharmacy.id}
                  onClick={() =>
                    navigate(`/reserve/${pharmacy.id}`, {
                      state: { medicationIds: availableMedsHere },
                    })
                  }
                  className="w-full bg-white rounded-2xl p-4 border border-[#E5E7EB] shadow-sm text-left active:bg-[#F3F4F6] hover:border-[#0EA5A4]/30 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="text-[#111827] text-[15px]">
                        {pharmacy.name}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-1">
                        <MapPin size={13} className="text-[#9CA3AF]" />
                        <span className="text-[#6B7280] text-[13px]">
                          {pharmacy.distance}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] ${
                          pharmacy.openNow
                            ? "bg-[#DCFCE7] text-[#16A34A]"
                            : "bg-[#FEE2E2] text-[#DC2626]"
                        }`}
                      >
                        <Clock size={10} />
                        {pharmacy.openNow ? "Ouvert" : "Ferme"}
                      </span>
                    </div>
                  </div>

                  <p className="text-[#9CA3AF] text-[12px] mb-2">
                    {pharmacy.address}
                  </p>

                  {availableMedsHere.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {availableMedsHere.map((medId) => {
                        const med = medications.find((m) => m.id === medId);
                        return (
                          <span
                            key={medId}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[12px]"
                            style={{
                              backgroundColor: "#16A34A10",
                              color: "#16A34A",
                            }}
                          >
                            <CheckCircle2 size={12} />
                            {med?.name || medId}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-1">
                    <div className="flex items-center gap-1.5 text-[#9CA3AF] text-[12px]">
                      <Clock size={12} />
                      <span>{pharmacy.hours}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[#0EA5A4] text-[13px]">
                      Reserver <ChevronRight size={14} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}