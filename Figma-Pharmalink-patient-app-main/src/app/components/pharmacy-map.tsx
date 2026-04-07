import { useState, useMemo, useRef } from "react";
import {
  MapPin,
  Clock,
  Phone,
  CheckCircle2,
  ChevronRight,
  X,
} from "lucide-react";
import type { Pharmacy, Medication } from "../data/mock-data";

interface PharmacyMapProps {
  pharmacies: Pharmacy[];
  medications: Medication[];
  selectedMedications: string[];
  onSelectPharmacy: (pharmacyId: string, availableMedIds: string[]) => void;
}

export function PharmacyMap({
  pharmacies,
  medications,
  selectedMedications,
  onSelectPharmacy,
}: PharmacyMapProps) {
  const [selectedPin, setSelectedPin] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  // Calculate bounds from pharmacy coordinates
  const bounds = useMemo(() => {
    if (pharmacies.length === 0)
      return { minLat: 48.84, maxLat: 48.88, minLng: 2.3, maxLng: 2.37 };
    const lats = pharmacies.map((p) => p.lat);
    const lngs = pharmacies.map((p) => p.lng);
    // Generous padding so all pin bodies + badges stay well inside the viewBox
    const latSpread = Math.max(...lats) - Math.min(...lats);
    const lngSpread = Math.max(...lngs) - Math.min(...lngs);
    const latPad = Math.max(0.025, latSpread * 0.45);
    const lngPad = Math.max(0.025, lngSpread * 0.45);
    return {
      minLat: Math.min(...lats) - latPad,
      maxLat: Math.max(...lats) + latPad,
      minLng: Math.min(...lngs) - lngPad,
      maxLng: Math.max(...lngs) + lngPad,
    };
  }, [pharmacies]);

  // Convert lat/lng to pixel position
  const toPixel = (lat: number, lng: number, width: number, height: number) => {
    const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * width;
    const y =
      ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * height;
    return { x, y };
  };

  const getAvailableMedCount = (pharmacy: Pharmacy) => {
    if (selectedMedications.length === 0) {
      return pharmacy.medications.filter((m) => m.available).length;
    }
    return selectedMedications.filter((medId) =>
      pharmacy.medications.some((m) => m.medicationId === medId && m.available)
    ).length;
  };

  const getAvailableMedIds = (pharmacy: Pharmacy) => {
    if (selectedMedications.length === 0) {
      return pharmacy.medications
        .filter((m) => m.available)
        .map((m) => m.medicationId);
    }
    return selectedMedications.filter((medId) =>
      pharmacy.medications.some((m) => m.medicationId === medId && m.available)
    );
  };

  const selectedPharmacy = pharmacies.find((p) => p.id === selectedPin);

  // Map dimensions
  const mapWidth = 400;
  const mapHeight = 280;

  // Generate street grid lines for map background
  const streetLines = useMemo(() => {
    const lines: { x1: number; y1: number; x2: number; y2: number; opacity: number }[] = [];
    // Horizontal streets
    for (let i = 1; i <= 5; i++) {
      const y = (mapHeight / 6) * i;
      lines.push({ x1: 0, y1: y, x2: mapWidth, y2: y, opacity: 0.12 + (i % 2) * 0.06 });
    }
    // Vertical streets
    for (let i = 1; i <= 6; i++) {
      const x = (mapWidth / 7) * i;
      lines.push({ x1: x, y1: 0, x2: x, y2: mapHeight, opacity: 0.12 + (i % 2) * 0.06 });
    }
    // Diagonal avenue
    lines.push({ x1: 0, y1: mapHeight * 0.2, x2: mapWidth, y2: mapHeight * 0.8, opacity: 0.15 });
    lines.push({ x1: mapWidth * 0.15, y1: 0, x2: mapWidth * 0.85, y2: mapHeight, opacity: 0.1 });
    return lines;
  }, []);

  // Generate building blocks
  const blocks = useMemo(() => {
    const b: { x: number; y: number; w: number; h: number; rx: number; opacity: number }[] = [];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 6; col++) {
        if ((row + col) % 2 === 0) {
          const x = (mapWidth / 7) * (col + 0.6) + (row % 2) * 8;
          const y = (mapHeight / 6) * (row + 0.5) + (col % 2) * 6;
          b.push({
            x,
            y,
            w: 22 + (col % 3) * 8,
            h: 16 + (row % 3) * 6,
            rx: 2,
            opacity: 0.06 + ((row + col) % 3) * 0.02,
          });
        }
      }
    }
    return b;
  }, []);

  return (
    <div className="relative" ref={mapRef}>
      {/* Map Container */}
      <div
        className="relative bg-[#EEF7F6] rounded-2xl overflow-hidden border border-[#D1E7E5]"
        style={{ height: "clamp(200px, 42vh, 360px)" }}
      >
        <svg
          viewBox={`0 0 ${mapWidth} ${mapHeight}`}
          className="w-full h-full"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Background */}
          <rect width={mapWidth} height={mapHeight} fill="#EEF7F6" />

          {/* Park areas */}
          <ellipse cx={mapWidth * 0.2} cy={mapHeight * 0.7} rx={35} ry={25} fill="#D1FAE5" opacity={0.5} />
          <ellipse cx={mapWidth * 0.75} cy={mapHeight * 0.3} rx={28} ry={20} fill="#D1FAE5" opacity={0.4} />

          {/* Building blocks */}
          {blocks.map((b, i) => (
            <rect
              key={`block-${i}`}
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx={b.rx}
              fill="#0EA5A4"
              opacity={b.opacity}
            />
          ))}

          {/* Street grid */}
          {streetLines.map((line, i) => (
            <line
              key={`street-${i}`}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke="#0EA5A4"
              strokeWidth={1.5}
              opacity={line.opacity}
            />
          ))}

          {/* Water / Seine */}
          <path
            d={`M 0 ${mapHeight * 0.55} Q ${mapWidth * 0.25} ${mapHeight * 0.48}, ${mapWidth * 0.5} ${mapHeight * 0.52} T ${mapWidth} ${mapHeight * 0.48}`}
            fill="none"
            stroke="#93C5FD"
            strokeWidth={4}
            opacity={0.35}
          />

          {/* User location (center-ish) */}
          <circle cx={mapWidth * 0.48} cy={mapHeight * 0.5} r={6} fill="#3B82F6" opacity={0.2} />
          <circle cx={mapWidth * 0.48} cy={mapHeight * 0.5} r={3.5} fill="#3B82F6" />
          <circle cx={mapWidth * 0.48} cy={mapHeight * 0.5} r={6} fill="none" stroke="#3B82F6" strokeWidth={1} opacity={0.4}>
            <animate attributeName="r" from="6" to="14" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.4" to="0" dur="2s" repeatCount="indefinite" />
          </circle>

          {/* Pharmacy pins */}
          {pharmacies.map((pharmacy) => {
            const pos = toPixel(pharmacy.lat, pharmacy.lng, mapWidth, mapHeight);
            const medCount = getAvailableMedCount(pharmacy);
            const isSelected = selectedPin === pharmacy.id;
            const pinColor = pharmacy.openNow ? "#0EA5A4" : "#9CA3AF";
            const pinScale = isSelected ? 1.25 : 1;

            return (
              <g
                key={pharmacy.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                onClick={() => setSelectedPin(isSelected ? null : pharmacy.id)}
                style={{ cursor: "pointer" }}
              >
                {/* Selection ring */}
                {isSelected && (
                  <circle cx={0} cy={-8} r={18} fill={pinColor} opacity={0.12}>
                    <animate attributeName="r" from="18" to="24" dur="1.5s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.12" to="0" dur="1.5s" repeatCount="indefinite" />
                  </circle>
                )}

                {/* Pin shadow */}
                <ellipse cx={0} cy={2} rx={5 * pinScale} ry={2 * pinScale} fill="#000" opacity={0.1} />

                {/* Pin body */}
                <g transform={`scale(${pinScale})`}>
                  <path
                    d="M0 0 C0 0, -9 -6, -9 -13 C-9 -19, -5 -23, 0 -23 C5 -23, 9 -19, 9 -13 C9 -6, 0 0, 0 0 Z"
                    fill={isSelected ? pinColor : pinColor}
                    stroke="white"
                    strokeWidth={1.5}
                    opacity={isSelected ? 1 : 0.9}
                  />
                  {/* Cross icon inside pin */}
                  <line x1={-3} y1={-14} x2={3} y2={-14} stroke="white" strokeWidth={1.8} strokeLinecap="round" />
                  <line x1={0} y1={-17} x2={0} y2={-11} stroke="white" strokeWidth={1.8} strokeLinecap="round" />
                </g>

                {/* Badge - medication count (top right) */}
                <g transform={`translate(${7 * pinScale}, ${-22 * pinScale})`}>
                  <circle r={7} fill="#EF4444" stroke="white" strokeWidth={1.2} />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="white"
                    fontSize={8}
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    {medCount}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Map legend */}
        <div className="absolute bottom-2 left-3 flex items-center gap-3">
          <div className="flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-md px-2 py-1">
            <div className="w-2 h-2 rounded-full bg-[#3B82F6]" />
            <span className="text-[10px] text-[#6B7280]">Vous</span>
          </div>
          <div className="flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-md px-2 py-1">
            <div className="w-2 h-2 rounded-full bg-[#0EA5A4]" />
            <span className="text-[10px] text-[#6B7280]">Ouverte</span>
          </div>
          <div className="flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-md px-2 py-1">
            <div className="w-2 h-2 rounded-full bg-[#9CA3AF]" />
            <span className="text-[10px] text-[#6B7280]">Fermée</span>
          </div>
        </div>
      </div>

      {/* Selected pharmacy detail card */}
      {selectedPharmacy && (
        <div className="mx-4 mt-3 bg-white rounded-2xl border border-[#E5E7EB] shadow-lg overflow-hidden">
          <div className="p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-[#111827] text-[15px]">
                    {selectedPharmacy.name}
                  </h4>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] ${
                      selectedPharmacy.openNow
                        ? "bg-[#DCFCE7] text-[#16A34A]"
                        : "bg-[#FEE2E2] text-[#DC2626]"
                    }`}
                  >
                    <Clock size={9} />
                    {selectedPharmacy.openNow ? "Ouvert" : "Ferme"}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin size={12} className="text-[#9CA3AF]" />
                  <span className="text-[#6B7280] text-[12px]">
                    {selectedPharmacy.distance}
                  </span>
                  <span className="text-[#D1D5DB]">|</span>
                  <Phone size={11} className="text-[#9CA3AF]" />
                  <span className="text-[#6B7280] text-[12px]">
                    {selectedPharmacy.phone}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedPin(null)}
                className="p-1 -mr-1 -mt-1 text-[#9CA3AF] hover:text-[#374151] transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-[#9CA3AF] text-[11px] mb-2">
              {selectedPharmacy.address}
            </p>

            {/* Available medications */}
            {(() => {
              const availMedIds = getAvailableMedIds(selectedPharmacy);
              if (availMedIds.length === 0) return null;
              return (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {availMedIds.map((medId) => {
                    const med = medications.find((m) => m.id === medId);
                    return (
                      <span
                        key={medId}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px]"
                        style={{
                          backgroundColor: "#16A34A10",
                          color: "#16A34A",
                        }}
                      >
                        <CheckCircle2 size={10} />
                        {med?.name || medId}
                      </span>
                    );
                  })}
                </div>
              );
            })()}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[#9CA3AF] text-[11px]">
                <Clock size={11} />
                <span>{selectedPharmacy.hours}</span>
              </div>
              <button
                onClick={() =>
                  onSelectPharmacy(
                    selectedPharmacy.id,
                    getAvailableMedIds(selectedPharmacy)
                  )
                }
                className="flex items-center gap-1 bg-[#0EA5A4] text-white px-3 py-1.5 rounded-xl text-[13px] hover:bg-[#0D9695] active:bg-[#0B8584] transition-colors"
              >
                Reserver <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}