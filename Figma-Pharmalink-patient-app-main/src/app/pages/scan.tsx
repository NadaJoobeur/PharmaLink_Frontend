import { useState } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  Camera,
  Upload,
  RotateCcw,
  Check,
  X,
  Pill,
  Plus,
  AlertTriangle,
  ChevronRight,
  Shield,
  Crop,
} from "lucide-react";
import { useAppContext } from "../context/app-context";
import { medications } from "../data/mock-data";

type ScanStep = "capture" | "adjust" | "extract" | "validate";

const stepLabels: Record<ScanStep, string> = {
  capture: "Capturer",
  adjust: "Ajuster",
  extract: "Extraction",
  validate: "Validation",
};

// Simulated OCR results
const simulatedOCRResults = [
  { id: "med1", name: "Doliprane 1000mg", matched: true, medicationId: "med1" },
  { id: "med5", name: "Augmentin 1g/125mg", matched: true, medicationId: "med5" },
  { id: "med8", name: "Ventoline 100µg", matched: true, medicationId: "med8" },
];

export function ScanPage() {
  const navigate = useNavigate();
  const { setSelectedMedications, setHasScannedOrdonnance } = useAppContext();
  const [step, setStep] = useState<ScanStep>("capture");
  const [imageUploaded, setImageUploaded] = useState(false);
  const [ocrResults, setOcrResults] = useState(simulatedOCRResults);
  const [isProcessing, setIsProcessing] = useState(false);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [manualAdd, setManualAdd] = useState("");

  const steps: ScanStep[] = ["capture", "adjust", "extract", "validate"];
  const currentStepIndex = steps.indexOf(step);

  const handleCapture = async () => {
    setImageUploaded(true);
    setStep("adjust");
  };

  const handleAdjust = () => {
    setStep("extract");
    setIsProcessing(true);
    // Simulate OCR processing
    setTimeout(() => {
      setIsProcessing(false);
      setStep("validate");
    }, 2000);
  };

  const handleRemoveResult = (id: string) => {
    setRemovedIds((prev) => [...prev, id]);
  };

  const handleAddManual = () => {
    if (!manualAdd.trim()) return;
    const found = medications.find(
      (m) =>
        m.name.toLowerCase().includes(manualAdd.toLowerCase()) ||
        m.dci.toLowerCase().includes(manualAdd.toLowerCase())
    );
    if (found) {
      const newResult = {
        id: `manual-${Date.now()}`,
        name: `${found.name} ${found.dosage}`,
        confidence: 1,
        matched: true,
        medicationId: found.id,
      };
      setOcrResults((prev) => [...prev, newResult]);
    }
    setManualAdd("");
  };

  const handleValidate = () => {
    const validResults = ocrResults.filter(
      (r) => !removedIds.includes(r.id) && r.matched
    );
    const medIds = validResults.map((r) => r.medicationId);
    setSelectedMedications(medIds);
    setHasScannedOrdonnance(true);
    navigate("/search-results");
  };

  return (
    <div className="min-h-screen bg-[#F8FFFE]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E7EB] px-4 pt-4 pb-3">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 text-[#374151] hover:bg-[#F3F4F6] rounded-xl transition-colors"
          >
            <ArrowLeft size={22} />
          </button>
          <h3 className="text-[#111827]">Scanner une ordonnance</h3>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center gap-1">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className="flex items-center gap-1.5 flex-1">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] flex-shrink-0 ${
                    i <= currentStepIndex
                      ? "bg-[#0EA5A4] text-white"
                      : "bg-[#E5E7EB] text-[#9CA3AF]"
                  }`}
                >
                  {i < currentStepIndex ? (
                    <Check size={12} />
                  ) : (
                    i + 1
                  )}
                </div>
                <span
                  className={`text-[11px] hidden sm:block ${
                    i <= currentStepIndex
                      ? "text-[#0EA5A4]"
                      : "text-[#9CA3AF]"
                  }`}
                >
                  {stepLabels[s]}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-1 rounded ${
                    i < currentStepIndex ? "bg-[#0EA5A4]" : "bg-[#E5E7EB]"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 pt-5">
        {/* Step 1: Capture */}
        {step === "capture" && (
          <div>
            <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden mb-4 flex justify-center">
              <div
                className="aspect-[3/4] bg-[#111827] flex flex-col items-center justify-center relative w-full"
                style={{
                  maxHeight: "max(200px, calc(68vh - 80px))",
                  maxWidth: "max(150px, calc((68vh - 80px) * 0.75))",
                }}
              >
                <div className="absolute inset-8 border-2 border-white/30 rounded-2xl" />
                <div className="absolute top-10 left-10 w-8 h-8 border-t-2 border-l-2 border-white/60 rounded-tl-lg" />
                <div className="absolute top-10 right-10 w-8 h-8 border-t-2 border-r-2 border-white/60 rounded-tr-lg" />
                <div className="absolute bottom-10 left-10 w-8 h-8 border-b-2 border-l-2 border-white/60 rounded-bl-lg" />
                <div className="absolute bottom-10 right-10 w-8 h-8 border-b-2 border-r-2 border-white/60 rounded-br-lg" />
                <Camera size={48} className="text-white/50 mb-4" />
                <p className="text-white/60 text-[14px] text-center px-8">
                  Placez votre ordonnance dans le cadre
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCapture}
                className="flex-1 bg-[#0EA5A4] text-white py-4 rounded-xl flex items-center justify-center gap-2 active:bg-[#0B8C8B] hover:bg-[#0B8C8B] transition-colors"
              >
                <Camera size={18} />
                Prendre une photo
              </button>
              <button
                onClick={handleCapture}
                className="p-4 border border-[#E5E7EB] rounded-xl text-[#374151] active:bg-[#F3F4F6] hover:bg-[#F3F4F6] transition-colors"
              >
                <Upload size={18} />
              </button>
            </div>

            <div className="flex items-center gap-1.5 justify-center mt-4 text-[#9CA3AF] text-[12px]">
              <Shield size={14} />
              <span>
                Les informations sensibles non nécessaires sont masquées
              </span>
            </div>
          </div>
        )}

        {/* Step 2: Adjust */}
        {step === "adjust" && (
          <div>
            <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden mb-4 flex justify-center">
              <div
                className="aspect-[3/4] bg-[#F3F4F6] flex flex-col items-center justify-center relative p-6 w-full"
                style={{
                  maxHeight: "max(200px, calc(68vh - 80px))",
                  maxWidth: "max(150px, calc((68vh - 80px) * 0.75))",
                }}
              >
                {/* Simulated ordonnance */}
                <div className="w-full h-full bg-white rounded-xl shadow-md p-4 flex flex-col">
                  <div className="border-b border-[#E5E7EB] pb-3 mb-3">
                    <div className="h-3 w-32 bg-[#E5E7EB] rounded mb-2" />
                    <div className="h-2 w-48 bg-[#E5E7EB] rounded mb-1" />
                    <div className="h-2 w-40 bg-[#E5E7EB] rounded" />
                  </div>
                  <div className="space-y-3 flex-1">
                    <div>
                      <div className="h-2.5 w-36 bg-[#0EA5A4]/20 rounded mb-1" />
                      <div className="h-2 w-52 bg-[#E5E7EB] rounded" />
                    </div>
                    <div>
                      <div className="h-2.5 w-44 bg-[#0EA5A4]/20 rounded mb-1" />
                      <div className="h-2 w-48 bg-[#E5E7EB] rounded" />
                    </div>
                    <div>
                      <div className="h-2.5 w-32 bg-[#0EA5A4]/20 rounded mb-1" />
                      <div className="h-2 w-56 bg-[#E5E7EB] rounded" />
                    </div>
                  </div>
                  <div className="border-t border-[#E5E7EB] pt-3 mt-3">
                    <div className="h-2 w-24 bg-[#E5E7EB] rounded mb-1" />
                    <div className="h-2 w-32 bg-[#E5E7EB] rounded" />
                  </div>
                </div>

                {/* Corner handles */}
                <div className="absolute top-4 left-4 w-6 h-6 border-t-3 border-l-3 border-[#0EA5A4] rounded-tl-lg cursor-move" />
                <div className="absolute top-4 right-4 w-6 h-6 border-t-3 border-r-3 border-[#0EA5A4] rounded-tr-lg cursor-move" />
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-3 border-l-3 border-[#0EA5A4] rounded-bl-lg cursor-move" />
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-3 border-r-3 border-[#0EA5A4] rounded-br-lg cursor-move" />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep("capture")}
                className="p-3.5 border border-[#E5E7EB] rounded-xl text-[#374151] active:bg-[#F3F4F6] transition-colors"
              >
                <RotateCcw size={18} />
              </button>
              <button
                onClick={handleAdjust}
                className="flex-1 bg-[#0EA5A4] text-white py-3.5 rounded-xl flex items-center justify-center gap-2 active:bg-[#0B8C8B] hover:bg-[#0B8C8B] transition-colors"
              >
                <Crop size={18} />
                Valider et analyser
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Extracting (auto-transition) */}
        {step === "extract" && isProcessing && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-[#F0FDFA] rounded-full flex items-center justify-center mx-auto mb-6">
              <div className="w-10 h-10 border-3 border-[#CCFBF1] border-t-[#0EA5A4] rounded-full animate-spin" />
            </div>
            <h3 className="text-[#111827] mb-2">Analyse en cours...</h3>
            <p className="text-[#6B7280] text-[14px]">
              Extraction des médicaments de votre ordonnance
            </p>
          </div>
        )}

        {/* Step 4: Validate */}
        {step === "validate" && (
          <div>
            <div className="bg-[#FEF3C7] rounded-2xl p-4 flex gap-3 mb-5">
              <AlertTriangle
                size={18}
                className="text-[#D97706] flex-shrink-0 mt-0.5"
              />
              <p className="text-[#92400E] text-[13px] leading-relaxed">
                Vérifiez les médicaments détectés avant de confirmer. L'OCR peut
                contenir des erreurs.
              </p>
            </div>

            <p className="text-[#6B7280] text-[13px] mb-3">
              Médicaments détectés
            </p>

            <div className="space-y-2 mb-4">
              {ocrResults
                .filter((r) => !removedIds.includes(r.id))
                .map((result) => (
                  <div
                    key={result.id}
                    className="bg-white rounded-2xl p-4 border border-[#E5E7EB] shadow-sm flex items-center gap-3"
                  >
                    <div className="w-10 h-10 bg-[#F0FDFA] rounded-xl flex items-center justify-center flex-shrink-0">
                      <Pill size={18} className="text-[#0EA5A4]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[#111827] text-[14px]">
                        {result.name}
                      </p>
                      {result.matched && (
                        <span className="text-[#16A34A] text-[11px]">
                          ✓ Correspondance trouvée
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveResult(result.id)}
                      className="p-1.5 text-[#9CA3AF] hover:text-[#DC2626] hover:bg-[#FEE2E2] rounded-lg transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
            </div>

            {/* Add manual */}
            <div className="flex gap-2 mb-6">
              <input
                type="text"
                value={manualAdd}
                onChange={(e) => setManualAdd(e.target.value)}
                placeholder="Ajouter un médicament..."
                className="flex-1 bg-[#F3F4F6] rounded-xl py-3 px-4 outline-none focus:ring-2 focus:ring-[#0EA5A4] transition-all text-[14px]"
                onKeyDown={(e) => e.key === "Enter" && handleAddManual()}
              />
              <button
                onClick={handleAddManual}
                className="p-3 bg-[#F0FDFA] text-[#0EA5A4] rounded-xl border border-[#0EA5A4]/20 active:bg-[#CCFBF1] transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>

            <button
              onClick={handleValidate}
              disabled={
                ocrResults.filter((r) => !removedIds.includes(r.id)).length ===
                0
              }
              className="w-full bg-[#0EA5A4] text-white py-4 rounded-xl flex items-center justify-center gap-2 active:bg-[#0B8C8B] hover:bg-[#0B8C8B] disabled:opacity-50 transition-all"
            >
              Rechercher les pharmacies
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}