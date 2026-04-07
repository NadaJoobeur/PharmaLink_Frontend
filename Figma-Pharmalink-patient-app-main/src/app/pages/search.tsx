import { useState, useMemo } from "react";
import { useNavigate } from "react-router";
import {
  Search as SearchIcon,
  ArrowLeft,
  Pill,
  ChevronRight,
  Info,
  X,
  ChevronDown,
  SlidersHorizontal,
  ScanLine,
} from "lucide-react";
import { medications } from "../data/mock-data";
import { useAppContext } from "../context/app-context";

const FORMS = [
  { label: "Comprimé",      value: "COMPRIME" },
  { label: "Gélule",        value: "GELULE" },
  { label: "Sirop",         value: "SIROP" },
  { label: "Injectable",    value: "INJECTABLE" },
  { label: "Pommade",       value: "POMMADE" },
  { label: "Suppositoire",  value: "SUPPOSITOIRE" },
  { label: "Poudre",        value: "POUDRE" },
];

const DOSAGE_UNITS = ["mg", "µg", "g", "ml", "UI", "%", "mg/ml"];

/** Checks whether a medication form matches one of our canonical form keys */
function formMatches(medForm: string, filterForm: string): boolean {
  const f = medForm.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  switch (filterForm) {
    case "COMPRIME":    return f.startsWith("comprime") || f.startsWith("comprimes");
    case "GELULE":      return f.startsWith("gelule");
    case "SIROP":       return f.startsWith("sirop");
    case "INJECTABLE":  return f.includes("injectable") || f.includes("injection") || f.includes("intraveineuse");
    case "POMMADE":     return f.startsWith("pommade");
    case "SUPPOSITOIRE":return f.startsWith("suppositoire");
    case "POUDRE":      return f.startsWith("poudre");
    default:            return true;
  }
}

/** Checks whether a medication dosage contains the given amount+unit */
function dosageMatches(medDosage: string, amount: string, unit: string): boolean {
  if (!amount.trim()) return true;
  const needle = `${amount.trim()}${unit}`.toLowerCase();
  return medDosage.toLowerCase().includes(needle);
}

export function SearchPage() {
  const [query, setQuery] = useState("");
  const [selectedForm, setSelectedForm] = useState("");
  const [dosageAmount, setDosageAmount] = useState("");
  const [dosageUnit, setDosageUnit] = useState("mg");
  const navigate = useNavigate();
  const { setSelectedMedications, setSearchQuery } = useAppContext();

  const results = useMemo(() => {
    if (!query.trim() && !selectedForm && !dosageAmount.trim()) return [];
    const q = query.toLowerCase();
    return medications.filter((m) => {
      const matchesQuery =
        !query.trim() ||
        m.name.toLowerCase().includes(q) ||
        m.dci.toLowerCase().includes(q) ||
        m.dosage.toLowerCase().includes(q);
      const matchesForm = !selectedForm || formMatches(m.form, selectedForm);
      const matchesDosage = dosageMatches(m.dosage, dosageAmount, dosageUnit);
      return matchesQuery && matchesForm && matchesDosage;
    });
  }, [query, selectedForm, dosageAmount, dosageUnit]);

  const suggestions = useMemo(() => {
    if (!query.trim() || query.length < 2) return [];
    const q = query.toLowerCase();
    return medications
      .map((m) => m.name)
      .filter((n) => {
        const nl = n.toLowerCase();
        return nl.startsWith(q.slice(0, 3)) && !nl.includes(q);
      })
      .slice(0, 3);
  }, [query]);

  const handleSelectMedication = (medId: string) => {
    setSelectedMedications([medId]);
    setSearchQuery(query);
    navigate("/search-results");
  };

  const handleSearchAll = () => {
    const matchedIds = results.map((r) => r.id);
    if (matchedIds.length > 0) {
      setSelectedMedications(matchedIds);
      setSearchQuery(query);
      navigate("/search-results");
    }
  };

  const clearFilters = () => {
    setSelectedForm("");
    setDosageAmount("");
    setDosageUnit("mg");
  };

  const hasActiveFilters = selectedForm || dosageAmount.trim();
  const hasResults = query.trim() || hasActiveFilters;
  const activeFilterCount = (selectedForm ? 1 : 0) + (dosageAmount.trim() ? 1 : 0);

  return (
    <div className="min-h-screen bg-[#F8FFFE]">
      {/* Search Header */}
      <div className="bg-white border-b border-[#E5E7EB] px-4 pt-4 pb-4 sticky top-14 md:top-0 z-10">
        {/* Search bar row */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 text-[#374151] hover:bg-[#F3F4F6] rounded-xl transition-colors"
          >
            <ArrowLeft size={22} />
          </button>
          <div className="flex-1 relative">
            <SearchIcon
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nom du médicament ou DCI..."
              className="w-full bg-[#F3F4F6] rounded-xl py-3 pl-10 pr-16 outline-none focus:ring-2 focus:ring-[#0EA5A4] transition-all text-[15px]"
              autoFocus
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="p-0.5 text-[#9CA3AF] hover:text-[#6B7280] transition-colors"
                >
                  <X size={15} />
                </button>
              )}
              <button
                onClick={() => navigate("/scan")}
                title="Scanner une ordonnance"
                className="p-1 text-[#9CA3AF] hover:text-[#0EA5A4] hover:bg-[#E5E7EB] rounded-lg transition-colors"
              >
                <ScanLine size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Advanced filters — always visible */}
        <div className="mt-3 space-y-4">
          <div className="flex items-center gap-1.5 text-[13px] text-[#0EA5A4]">
            <SlidersHorizontal size={13} />
            <span>Filtres avancés</span>
            {activeFilterCount > 0 && (
              <span className="bg-[#0EA5A4] text-white text-[10px] px-1.5 py-0.5 rounded-full leading-none">
                {activeFilterCount}
              </span>
            )}
          </div>

          {/* ── Forme ── */}
          <div>
            <label className="text-[#6B7280] text-[12px] mb-2 block">
              Forme pharmaceutique
            </label>
            <div className="relative">
              <select
                value={selectedForm}
                onChange={(e) => setSelectedForm(e.target.value)}
                className="w-full appearance-none bg-[#F3F4F6] rounded-xl py-2.5 pl-3 pr-10 text-[14px] outline-none focus:ring-2 focus:ring-[#0EA5A4] transition-all text-[#374151] cursor-pointer"
              >
                <option value="">Toutes les formes</option>
                {FORMS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] pointer-events-none"
              />
            </div>
          </div>

          {/* ── Dosage ── */}
          <div>
            <label className="text-[#6B7280] text-[12px] mb-2 block">
              Dosage
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                value={dosageAmount}
                onChange={(e) => setDosageAmount(e.target.value)}
                placeholder="Ex : 500"
                className="flex-1 bg-[#F3F4F6] rounded-xl py-2.5 px-3 text-[14px] outline-none focus:ring-2 focus:ring-[#0EA5A4] transition-all text-[#374151] min-w-0"
              />
              <div className="relative flex-shrink-0">
                <select
                  value={dosageUnit}
                  onChange={(e) => setDosageUnit(e.target.value)}
                  className="appearance-none bg-[#F3F4F6] rounded-xl py-2.5 pl-3 pr-8 text-[14px] outline-none focus:ring-2 focus:ring-[#0EA5A4] transition-all text-[#374151] h-full cursor-pointer"
                >
                  {DOSAGE_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={13}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] pointer-events-none"
                />
              </div>
            </div>
          </div>

          {/* Clear filters */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-[#DC2626] text-[13px] flex items-center gap-1"
            >
              <X size={12} />
              Effacer les filtres
            </button>
          )}
        </div>
      </div>

      <div className="px-5 pt-4">
        {/* No query — info card */}
        {!hasResults && (
          <div className="bg-[#EFF6FF] rounded-2xl p-4 flex gap-3">
            <Info size={18} className="text-[#2563EB] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-[#1D4ED8] text-[14px] mb-1">Recherche par DCI</p>
              <p className="text-[#374151] text-[13px] leading-relaxed">
                Vous pouvez rechercher par nom commercial (ex&nbsp;: Doliprane) ou par DCI
                (ex&nbsp;: Paracétamol). Utilisez les filtres pour affiner par forme et
                dosage.
              </p>
            </div>
          </div>
        )}

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="mb-4">
            <p className="text-[#6B7280] text-[12px] mb-2">Vouliez-vous dire&nbsp;?</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => setQuery(s)}
                  className="bg-[#FEF3C7] border border-[#D97706]/20 rounded-full px-3 py-1.5 text-[#92400E] text-[13px]"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {hasResults && results.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[#6B7280] text-[13px]">
                {results.length} résultat{results.length > 1 ? "s" : ""}
              </p>
              {results.length > 1 && (
                <button
                  onClick={handleSearchAll}
                  className="text-[#0EA5A4] text-[13px] flex items-center gap-0.5"
                >
                  Voir pharmacies <ChevronRight size={14} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {results.map((med) => (
                <button
                  key={med.id}
                  onClick={() => handleSelectMedication(med.id)}
                  className="w-full bg-white rounded-2xl p-4 border border-[#E5E7EB] shadow-sm text-left flex items-center gap-3 active:bg-[#F3F4F6] hover:border-[#0EA5A4]/30 hover:shadow-md transition-all"
                >
                  <div className="w-10 h-10 bg-[#F0FDFA] rounded-xl flex items-center justify-center flex-shrink-0">
                    <Pill size={18} className="text-[#0EA5A4]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[#111827] text-[15px] truncate">{med.name}</span>
                      {med.generic && (
                        <span className="bg-[#DCFCE7] text-[#16A34A] text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0">
                          Générique
                        </span>
                      )}
                    </div>
                    <p className="text-[#6B7280] text-[13px] truncate">
                      {med.dci} — {med.dosage} — {med.form}
                    </p>
                    {med.generic && med.genericOf && (
                      <p className="text-[#9CA3AF] text-[12px] mt-0.5">
                        Équivalent de {med.genericOf}
                      </p>
                    )}
                  </div>
                  <ChevronRight size={18} className="text-[#D1D5DB] flex-shrink-0" />
                </button>
              ))}
            </div>
          </>
        )}

        {/* No results */}
        {hasResults && results.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-[#F3F4F6] rounded-full flex items-center justify-center mx-auto mb-4">
              <SearchIcon size={28} className="text-[#9CA3AF]" />
            </div>
            <p className="text-[#374151] mb-1">Aucun résultat</p>
            <p className="text-[#6B7280] text-[14px]">
              Vérifiez l'orthographe ou essayez d'autres filtres
            </p>
          </div>
        )}
      </div>
    </div>
  );
}