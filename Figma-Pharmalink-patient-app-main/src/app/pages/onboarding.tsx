import { useState } from "react";
import { useNavigate } from "react-router";
import { Search, Camera, MapPin, ChevronRight, Shield } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const slides = [
  {
    icon: Search,
    title: "Trouvez vos médicaments",
    description: "Recherchez n'importe quel médicament et découvrez les pharmacies qui l'ont en stock près de chez vous.",
    color: "#0EA5A4",
  },
  {
    icon: Camera,
    title: "Scannez votre ordonnance",
    description: "Photographiez votre ordonnance et laissez notre technologie identifier automatiquement vos médicaments.",
    color: "#2563EB",
  },
  {
    icon: MapPin,
    title: "Réservez en pharmacie",
    description: "Réservez vos médicaments et récupérez-les dans la pharmacie de votre choix, sans attente.",
    color: "#0B8C8B",
  },
];

export function OnboardingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      navigate("/login");
    }
  };

  const handleSkip = () => {
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-white flex flex-col max-w-lg mx-auto">
      {/* Skip button */}
      <div className="flex justify-end p-4">
        <button
          onClick={handleSkip}
          className="text-[#6B7280] px-4 py-2 text-[14px]"
        >
          Passer
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center text-center"
          >
            {/* Icon circle */}
            <div
              className="w-28 h-28 rounded-full flex items-center justify-center mb-10"
              style={{ backgroundColor: `${slides[currentSlide].color}15` }}
            >
              {(() => {
                const Icon = slides[currentSlide].icon;
                return (
                  <Icon
                    size={48}
                    color={slides[currentSlide].color}
                    strokeWidth={1.5}
                  />
                );
              })()}
            </div>

            <h1 className="text-[#111827] mb-4">{slides[currentSlide].title}</h1>
            <p className="text-[#6B7280] max-w-sm text-[15px] leading-relaxed">
              {slides[currentSlide].description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom section */}
      <div className="px-8 pb-10">
        {/* Dots */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`rounded-full transition-all duration-300 ${
                i === currentSlide
                  ? "w-8 h-2 bg-[#0EA5A4]"
                  : "w-2 h-2 bg-[#D1D5DB]"
              }`}
            />
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={handleNext}
          className="w-full bg-[#0EA5A4] text-white py-4 rounded-xl flex items-center justify-center gap-2 active:bg-[#0B8C8B] hover:bg-[#0B8C8B] transition-colors"
        >
          <span>
            {currentSlide < slides.length - 1 ? "Suivant" : "Commencer"}
          </span>
          <ChevronRight size={18} />
        </button>

        {/* Trust badge */}
        <div className="flex items-center justify-center gap-1.5 mt-4 text-[#6B7280] text-[12px]">
          <Shield size={14} />
          <span>Vos données de santé sont protégées</span>
        </div>
      </div>
    </div>
  );
}