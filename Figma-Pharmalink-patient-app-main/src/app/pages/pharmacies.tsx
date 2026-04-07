import { useState } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Phone,
  List,
  Map,
  ChevronRight,
  Navigation,
} from "lucide-react";
import { pharmacies } from "../data/mock-data";

export function PharmaciesPage() {
  const navigate = useNavigate();
  const [view, setView] = useState<"list" | "map">("list");
  const [selectedRadius, setSelectedRadius] = useState(5);

  const filtered = pharmacies.filter((p) => p.distanceKm <= selectedRadius);

  return (
    <div className="min-h-screen bg-[#F8FFFE]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E7EB] px-4 pt-4 pb-3 sticky top-14 md:top-0 z-10">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 text-[#374151] hover:bg-[#F3F4F6] rounded-xl transition-colors"
          >
            <ArrowLeft size={22} />
          </button>
          <h3 className="text-[#111827] flex-1">Pharmacies proches</h3>
          {/* Toggle View */}
          <div className="flex bg-[#F3F4F6] rounded-xl p-0.5">
            <button
              onClick={() => setView("list")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                view === "list"
                  ? "bg-white text-[#0EA5A4] shadow-sm"
                  : "text-[#6B7280]"
              }`}
            >
              <List size={16} />
            </button>
            <button
              onClick={() => setView("map")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                view === "map"
                  ? "bg-white text-[#0EA5A4] shadow-sm"
                  : "text-[#6B7280]"
              }`}
            >
              <Map size={16} />
            </button>
          </div>
        </div>

        {/* Radius filter */}
        <div className="px-1">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[#6B7280] text-[12px]">Rayon de recherche</p>
            <span className="text-[#0EA5A4] text-[13px]">{selectedRadius} km</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={selectedRadius}
            onChange={(e) => setSelectedRadius(Number(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #0EA5A4 0%, #0EA5A4 ${((selectedRadius - 1) / 9) * 100}%, #E5E7EB ${((selectedRadius - 1) / 9) * 100}%, #E5E7EB 100%)`,
              accentColor: "#0EA5A4",
            }}
          />
          <div className="flex justify-between mt-1">
            <span className="text-[#9CA3AF] text-[11px]">1 km</span>
            <span className="text-[#9CA3AF] text-[11px]">10 km</span>
          </div>
        </div>
      </div>

      {view === "list" ? (
        <div className="px-5 pt-4">
          <p className="text-[#6B7280] text-[13px] mb-3">
            {filtered.length} pharmacie{filtered.length > 1 ? "s" : ""} dans un
            rayon de {selectedRadius} km
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filtered.map((pharmacy) => (
              <div
                key={pharmacy.id}
                className="bg-white rounded-2xl p-4 border border-[#E5E7EB] shadow-sm hover:border-[#0EA5A4]/30 hover:shadow-md transition-all"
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
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] ${
                      pharmacy.openNow
                        ? "bg-[#DCFCE7] text-[#16A34A]"
                        : "bg-[#FEE2E2] text-[#DC2626]"
                    }`}
                  >
                    <Clock size={10} />
                    {pharmacy.openNow ? "Ouvert" : "Fermé"}
                  </span>
                </div>

                <p className="text-[#9CA3AF] text-[12px] mb-3">
                  {pharmacy.address}
                </p>

                <div className="flex items-center gap-1.5 text-[#6B7280] text-[13px] mb-3">
                  <Clock size={13} />
                  <span>{pharmacy.hours}</span>
                </div>

                <div className="flex items-center gap-1.5 text-[#6B7280] text-[13px] mb-3">
                  <Phone size={13} />
                  <span>{pharmacy.phone}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => navigate(`/reserve/${pharmacy.id}`)}
                    className="flex-1 bg-[#0EA5A4] text-white py-2.5 rounded-xl text-[14px] flex items-center justify-center gap-1.5 active:bg-[#0B8C8B] hover:bg-[#0B8C8B] transition-colors"
                  >
                    Réserver ici
                  </button>
                  <button className="p-2.5 border border-[#E5E7EB] rounded-xl text-[#6B7280] active:bg-[#F3F4F6] hover:bg-[#F3F4F6] transition-colors">
                    <Navigation size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Map View - Simulated */
        <div className="relative h-[calc(100vh-180px)]">
          <div className="w-full h-full bg-[#E8F4F8] flex items-center justify-center relative overflow-hidden">
            {/* Simulated map grid */}
            <div className="absolute inset-0 opacity-10">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={`h-${i}`}
                  className="absolute w-full h-px bg-[#0EA5A4]"
                  style={{ top: `${i * 5}%` }}
                />
              ))}
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={`v-${i}`}
                  className="absolute h-full w-px bg-[#0EA5A4]"
                  style={{ left: `${i * 5}%` }}
                />
              ))}
            </div>

            {/* User position */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
              <div className="w-4 h-4 bg-[#2563EB] rounded-full border-3 border-white shadow-lg">
                <div className="absolute inset-0 bg-[#2563EB]/30 rounded-full animate-ping" />
              </div>
            </div>

            {/* Pharmacy pins */}
            {filtered.map((pharmacy, i) => {
              const positions = [
                { top: "30%", left: "35%" },
                { top: "25%", left: "60%" },
                { top: "55%", left: "25%" },
                { top: "65%", left: "70%" },
                { top: "40%", left: "75%" },
              ];
              const pos = positions[i % positions.length];
              return (
                <button
                  key={pharmacy.id}
                  onClick={() => navigate(`/reserve/${pharmacy.id}`)}
                  className="absolute z-20 group"
                  style={{ top: pos.top, left: pos.left }}
                >
                  <div className="relative">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-2 border-white ${
                        pharmacy.openNow ? "bg-[#16A34A]" : "bg-[#DC2626]"
                      }`}
                    >
                      <MapPin size={18} className="text-white" />
                    </div>
                    <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-white rounded-lg px-2 py-1 shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity">
                      <p className="text-[11px] text-[#111827]">
                        {pharmacy.name}
                      </p>
                      <p className="text-[10px] text-[#6B7280]">
                        {pharmacy.distance}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}

            <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm rounded-xl p-3 shadow-lg">
              <p className="text-[#6B7280] text-[12px] text-center">
                📍 Carte simulée — Appuyez sur un marqueur pour réserver
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}