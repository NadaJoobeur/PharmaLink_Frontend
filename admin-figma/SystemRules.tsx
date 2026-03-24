import React, { useState } from 'react';
import {
  Cog, Save, CheckCircle2,
  AlertTriangle, MapPin
} from 'lucide-react';

interface Rule {
  id: string;
  label: string;
  description: string;
  value: number;
  unit: string;
}

const initialRules: Rule[] = [
  { id: 'r1', label: 'Rayon maximal de recherche', description: 'Distance maximale pour la recherche de pharmacies par les patients', value: 50, unit: 'km' },
  { id: 'r2', label: 'Rayon minimal de recherche', description: 'Distance minimale pour la recherche de pharmacies par les patients', value: 1, unit: 'km' },
  { id: 'r3', label: 'Limite de résultats de recherche', description: 'Nombre maximal de pharmacies affichées dans les résultats de recherche', value: 20, unit: 'résultats' },
];

export function SystemRules() {
  const [rules, setRules] = useState<Rule[]>(initialRules);
  const [saved, setSaved] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const updateRule = (id: string, value: number) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, value } : r));
    setSaved(false);
  };

  const handleSave = () => {
    setShowConfirmModal(true);
  };

  const confirmSave = () => {
    setShowConfirmModal(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-[22px]" style={{ fontWeight: 600 }}>Règles système</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">Configurez les paramètres de recherche de la plateforme</p>
      </div>

      {saved && (
        <div className="bg-success-bg border border-green-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
          <p className="text-[13px] text-success" style={{ fontWeight: 500 }}>Paramètres enregistrés avec succès</p>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6">
        <h3 className="text-[15px] text-gray-900 flex items-center gap-2 mb-6" style={{ fontWeight: 600 }}>
          <MapPin className="w-4 h-4 text-gray-400" /> Paramètres de recherche
        </h3>
        <div className="space-y-6">
          {rules.map((rule) => (
            <div key={rule.id} className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="text-[13px] text-gray-900" style={{ fontWeight: 500 }}>{rule.label}</p>
                <p className="text-[11px] text-gray-400 mt-0.5">{rule.description}</p>
              </div>
              <div className="shrink-0 flex items-center gap-2">
                <input
                  type="number"
                  value={rule.value}
                  onChange={(e) => updateRule(rule.id, parseInt(e.target.value) || 0)}
                  className="w-20 text-center px-3 py-1.5 rounded-lg border border-gray-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{ fontWeight: 500 }}
                  min={0}
                />
                <span className="text-[12px] text-gray-400 min-w-[60px]">{rule.unit}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-[14px]"
          style={{ fontWeight: 600 }}
        >
          <Save className="w-4 h-4" /> Enregistrer les modifications
        </button>
      </div>

      {/* Confirm modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6">
            <div className="w-12 h-12 bg-warning-bg rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-warning" />
            </div>
            <h3 className="text-[16px] text-gray-900 text-center mb-2" style={{ fontWeight: 600 }}>Confirmer les modifications ?</h3>
            <p className="text-[13px] text-gray-500 text-center mb-6">
              Ces modifications affecteront les paramètres de recherche pour l'ensemble des utilisateurs de la plateforme.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 text-[13px]"
                style={{ fontWeight: 500 }}
              >
                Annuler
              </button>
              <button
                onClick={confirmSave}
                className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 text-[13px]"
                style={{ fontWeight: 600 }}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
