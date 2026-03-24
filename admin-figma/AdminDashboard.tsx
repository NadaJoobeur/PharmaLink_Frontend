import React from 'react';
import { useNavigate } from 'react-router';
import {
  Building2, Users, Clock,
  ArrowRight
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts';
import {
  adminStats, monthlyStats, topMedications,
  mockPharmacies
} from '../../data/mock-data';

export function AdminDashboard() {
  const navigate = useNavigate();

  const pendingPharmacies = mockPharmacies.filter(p => p.status === 'pending');

  const kpiCards = [
    { label: 'Pharmacies actives', value: adminStats.activePharmacies, icon: Building2, color: 'text-teal-600', bgColor: 'bg-teal-50', borderColor: 'border-teal-200' },
    { label: 'En attente de validation', value: adminStats.pendingPharmacies, icon: Clock, color: 'text-warning', bgColor: 'bg-warning-bg', borderColor: 'border-orange-200' },
    { label: 'Patients inscrits', value: adminStats.totalPatients, icon: Users, color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px]" style={{ fontWeight: 600 }}>Tableau de bord administrateur</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">Vue d'ensemble de la plateforme PharmaLink</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {kpiCards.map((kpi, i) => (
          <div key={i} className={`bg-white rounded-xl border ${kpi.borderColor} p-4`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 ${kpi.bgColor} rounded-lg flex items-center justify-center`}>
                <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
              </div>
            </div>
            <div className="text-[24px] text-gray-900" style={{ fontWeight: 700 }}>{kpi.value}</div>
            <div className="text-[12px] text-gray-500 mt-0.5" style={{ fontWeight: 500 }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[15px] text-gray-900" style={{ fontWeight: 600 }}>Activite mensuelle</h3>
            <span className="text-[12px] text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">6 derniers mois</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="reservations" name="Reservations" stroke="#0EA5A4" strokeWidth={2} dot={{ r: 4, fill: '#0EA5A4' }} />
                <Line type="monotone" dataKey="pharmacies" name="Pharmacies" stroke="#2563EB" strokeWidth={2} dot={{ r: 4, fill: '#2563EB' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top medications */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[15px] text-gray-900" style={{ fontWeight: 600 }}>Top medicaments</h3>
            <span className="text-[12px] text-gray-400">Par recherches</span>
          </div>
          <div className="space-y-3">
            {topMedications.map((med, i) => (
              <div key={med.name} className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] shrink-0 ${
                  i < 3 ? 'bg-teal-100 text-teal-700' : 'bg-gray-100 text-gray-500'
                }`} style={{ fontWeight: 600 }}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-gray-900" style={{ fontWeight: 500 }}>{med.name}</span>
                    <span className="text-[12px] text-gray-500">{med.searches}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                    <div
                      className="bg-teal-500 h-1.5 rounded-full"
                      style={{ width: `${(med.searches / topMedications[0].searches) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pending pharmacies */}
      {pendingPharmacies.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-[15px] text-gray-900 flex items-center gap-2" style={{ fontWeight: 600 }}>
              <Clock className="w-4 h-4 text-warning" />
              Pharmacies en attente de validation ({pendingPharmacies.length})
            </h3>
            <button
              onClick={() => navigate('/admin/pharmacies')}
              className="flex items-center gap-1 text-[12px] text-blue-600 hover:text-blue-700"
              style={{ fontWeight: 500 }}
            >
              Gerer <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-gray-100">
            {pendingPharmacies.map((ph) => (
              <div key={ph.id} className="p-4 sm:px-5 flex items-center gap-4 hover:bg-gray-50 cursor-pointer"
                onClick={() => navigate('/admin/pharmacies')}>
                <div className="w-10 h-10 bg-warning-bg rounded-lg flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-warning" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[13px] text-gray-900" style={{ fontWeight: 500 }}>{ph.name}</span>
                  <p className="text-[12px] text-gray-500">{ph.owner} - {ph.city}</p>
                </div>
                <span className="text-[11px] text-gray-400">{ph.documentsCount} document</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}