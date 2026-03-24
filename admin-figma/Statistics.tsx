import React from 'react';
import {
  Users, Building2, CalendarClock,
  ArrowUp, Percent
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts';
import { adminStats, monthlyStats, topMedications, reservationStats } from '../../data/mock-data';

const COLORS = ['#0EA5A4', '#2563EB', '#16A34A', '#D97706', '#DC2626'];

const reservationByStatus = [
  { name: 'Confirmées', value: 45, color: '#16A34A' },
  { name: 'En attente', value: 20, color: '#2563EB' },
  { name: 'Refusées', value: 15, color: '#DC2626' },
  { name: 'Expirées', value: 12, color: '#D97706' },
  { name: 'Annulées', value: 8, color: '#6B7280' },
];

const cityStats = [
  { city: 'Casablanca', pharmacies: 15, reservations: 580 },
  { city: 'Rabat', pharmacies: 8, reservations: 320 },
  { city: 'Marrakech', pharmacies: 6, reservations: 240 },
  { city: 'Fès', pharmacies: 5, reservations: 180 },
  { city: 'Tanger', pharmacies: 4, reservations: 150 },
  { city: 'Agadir', pharmacies: 4, reservations: 120 },
];

export function Statistics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px]" style={{ fontWeight: 600 }}>Statistiques & Rapports</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">Analysez les performances de la plateforme</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <CalendarClock className="w-5 h-5 text-teal-600" />
            <span className="flex items-center gap-0.5 text-[11px] text-success" style={{ fontWeight: 500 }}>
              <ArrowUp className="w-3 h-3" /> +12%
            </span>
          </div>
          <div className="text-[22px] text-gray-900" style={{ fontWeight: 700 }}>{adminStats.totalReservations.toLocaleString()}</div>
          <div className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Total réservations</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <Percent className="w-5 h-5 text-success" />
            <span className="flex items-center gap-0.5 text-[11px] text-success" style={{ fontWeight: 500 }}>
              <ArrowUp className="w-3 h-3" /> +3%
            </span>
          </div>
          <div className="text-[22px] text-gray-900" style={{ fontWeight: 700 }}>{adminStats.confirmationRate}%</div>
          <div className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Taux de confirmation</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <span className="flex items-center gap-0.5 text-[11px] text-success" style={{ fontWeight: 500 }}>
              <ArrowUp className="w-3 h-3" /> +4
            </span>
          </div>
          <div className="text-[22px] text-gray-900" style={{ fontWeight: 700 }}>{adminStats.activePharmacies}</div>
          <div className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Pharmacies actives</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span className="flex items-center gap-0.5 text-[11px] text-success" style={{ fontWeight: 500 }}>
              <ArrowUp className="w-3 h-3" /> +8
            </span>
          </div>
          <div className="text-[22px] text-gray-900" style={{ fontWeight: 700 }}>{adminStats.totalPatients}</div>
          <div className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Patients inscrits</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reservations evolution */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-[15px] text-gray-900 mb-4" style={{ fontWeight: 600 }}>Évolution des réservations</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Area type="monotone" dataKey="reservations" name="Réservations" stroke="#0EA5A4" fill="#0EA5A4" fillOpacity={0.1} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Reservation by status */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-[15px] text-gray-900 mb-4" style={{ fontWeight: 600 }}>Répartition par statut</h3>
          <div className="h-64 flex items-center">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={reservationByStatus}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {reservationByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-2">
              {reservationByStatus.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }}></div>
                  <span className="text-[12px] text-gray-600 flex-1">{item.name}</span>
                  <span className="text-[12px] text-gray-900" style={{ fontWeight: 600 }}>{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* City stats */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-[15px] text-gray-900 mb-4" style={{ fontWeight: 600 }}>Activité par ville</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityStats} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="city" width={80} tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="pharmacies" name="Pharmacies" fill="#2563EB" radius={[0, 4, 4, 0]} />
                <Bar dataKey="reservations" name="Réservations" fill="#0EA5A4" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top searched medications */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-[15px] text-gray-900 mb-4" style={{ fontWeight: 600 }}>Top médicaments recherchés</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topMedications}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Bar dataKey="searches" name="Recherches" fill="#0EA5A4" radius={[4, 4, 0, 0]}>
                  {topMedications.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Weekly activity */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-[15px] text-gray-900 mb-4" style={{ fontWeight: 600 }}>Activité hebdomadaire</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reservationStats} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="reservations" name="Total" fill="#E5E7EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="confirmees" name="Confirmées" fill="#0EA5A4" radius={[4, 4, 0, 0]} />
              <Bar dataKey="refusees" name="Refusées" fill="#DC2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}