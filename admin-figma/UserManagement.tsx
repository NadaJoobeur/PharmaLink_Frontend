import React, { useState } from 'react';
import {
  Search, Users, Stethoscope, User as UserIcon, ToggleLeft,
  ToggleRight, Filter, Mail, Phone, MapPin
} from 'lucide-react';
import { mockUsers, formatDate, type User } from '../../data/mock-data';

type FilterRole = 'all' | 'pharmacien' | 'patient';

export function UserManagement() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<FilterRole>('all');

  const filtered = users.filter(u => {
    const fullName = `${u.prenom} ${u.nom}`.toLowerCase();
    const matchSearch = fullName.includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const counts = {
    all: users.length,
    pharmacien: users.filter(u => u.role === 'pharmacien').length,
    patient: users.filter(u => u.role === 'patient').length,
  };

  const toggleActive = (id: string) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, isActive: !u.isActive } : u));
  };

  const roleColors: Record<string, string> = {
    pharmacien: 'bg-teal-50 text-teal-700',
    patient: 'bg-blue-50 text-blue-700',
  };

  const roleLabels: Record<string, string> = {
    pharmacien: 'Pharmacien',
    patient: 'Patient',
  };

  const roleFilterOptions: { value: FilterRole; label: string }[] = [
    { value: 'all', label: 'Tous' },
    { value: 'pharmacien', label: 'Pharmaciens' },
    { value: 'patient', label: 'Patients' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px]" style={{ fontWeight: 600 }}>Gestion des utilisateurs</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">Gerez les comptes pharmaciens et patients de la plateforme</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
          <Users className="w-5 h-5 text-gray-500" />
          <div>
            <div className="text-[18px] text-gray-900" style={{ fontWeight: 600 }}>{counts.all}</div>
            <div className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Total</div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-teal-200 p-4 flex items-center gap-3">
          <Stethoscope className="w-5 h-5 text-teal-600" />
          <div>
            <div className="text-[18px] text-gray-900" style={{ fontWeight: 600 }}>{counts.pharmacien}</div>
            <div className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Pharmaciens</div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-blue-200 p-4 flex items-center gap-3">
          <UserIcon className="w-5 h-5 text-blue-600" />
          <div>
            <div className="text-[18px] text-gray-900" style={{ fontWeight: 600 }}>{counts.patient}</div>
            <div className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Patients</div>
          </div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom ou email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-[13px]"
          />
        </div>
        <div className="flex gap-2">
          {roleFilterOptions.map((f) => (
            <button
              key={f.value}
              onClick={() => setRoleFilter(f.value)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] whitespace-nowrap transition-colors border ${
                roleFilter === f.value
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-gray-200 bg-white text-gray-500 hover:bg-gray-50'
              }`}
              style={{ fontWeight: roleFilter === f.value ? 600 : 500 }}
            >
              {f.label}
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                roleFilter === f.value ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'
              }`} style={{ fontWeight: 600 }}>
                {counts[f.value]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Users list */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-5 py-3 text-left text-[11px] text-gray-500" style={{ fontWeight: 600 }}>NOM / PRENOM</th>
                <th className="px-5 py-3 text-left text-[11px] text-gray-500" style={{ fontWeight: 600 }}>EMAIL</th>
                <th className="px-5 py-3 text-left text-[11px] text-gray-500" style={{ fontWeight: 600 }}>TELEPHONE</th>
                <th className="px-5 py-3 text-left text-[11px] text-gray-500" style={{ fontWeight: 600 }}>ROLE</th>
                <th className="px-5 py-3 text-center text-[11px] text-gray-500" style={{ fontWeight: 600 }}>INSCRIPTION</th>
                <th className="px-5 py-3 text-center text-[11px] text-gray-500" style={{ fontWeight: 600 }}>STATUT</th>
                <th className="px-5 py-3 text-center text-[11px] text-gray-500" style={{ fontWeight: 600 }}>ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((user) => (
                <tr key={user.id} className={`hover:bg-gray-50 transition-colors ${!user.isActive ? 'opacity-50' : ''}`}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                        <span className="text-[12px] text-gray-600" style={{ fontWeight: 600 }}>
                          {user.prenom[0]}{user.nom[0]}
                        </span>
                      </div>
                      <div>
                        <span className="text-[13px] text-gray-900" style={{ fontWeight: 500 }}>{user.prenom} {user.nom}</span>
                        {user.adresse && (
                          <div className="flex items-center gap-1 text-[11px] text-gray-400">
                            <MapPin className="w-3 h-3" /> {user.adresse}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1 text-[12px] text-gray-600">
                      <Mail className="w-3 h-3 text-gray-400" /> {user.email}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    {user.telephone ? (
                      <div className="flex items-center gap-1 text-[12px] text-gray-600">
                        <Phone className="w-3 h-3 text-gray-400" /> {user.telephone}
                      </div>
                    ) : (
                      <span className="text-[12px] text-gray-300">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] ${roleColors[user.role] || 'bg-gray-100 text-gray-500'}`} style={{ fontWeight: 500 }}>
                      {roleLabels[user.role] || user.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center text-[12px] text-gray-500">{formatDate(user.createdAt)}</td>
                  <td className="px-5 py-3.5 text-center">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] ${
                      user.isActive ? 'bg-success-bg text-success' : 'bg-gray-100 text-gray-500'
                    }`} style={{ fontWeight: 500 }}>
                      {user.isActive ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <button
                      onClick={() => toggleActive(user.id)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        user.isActive
                          ? 'text-success hover:bg-success-bg'
                          : 'text-gray-400 hover:bg-gray-100'
                      }`}
                      title={user.isActive ? 'Desactiver' : 'Activer'}
                    >
                      {user.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile */}
        <div className="md:hidden divide-y divide-gray-100">
          {filtered.map((user) => (
            <div key={user.id} className={`p-4 ${!user.isActive ? 'opacity-50' : ''}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-[12px] text-gray-600" style={{ fontWeight: 600 }}>
                      {user.prenom[0]}{user.nom[0]}
                    </span>
                  </div>
                  <div>
                    <span className="text-[13px] text-gray-900" style={{ fontWeight: 500 }}>{user.prenom} {user.nom}</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] ${roleColors[user.role] || 'bg-gray-100 text-gray-500'}`} style={{ fontWeight: 500 }}>
                        {roleLabels[user.role] || user.role}
                      </span>
                      <span className={`inline-flex px-1.5 py-0.5 rounded-full text-[10px] ${
                        user.isActive ? 'bg-success-bg text-success' : 'bg-gray-100 text-gray-500'
                      }`} style={{ fontWeight: 500 }}>
                        {user.isActive ? 'Actif' : 'Inactif'}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => toggleActive(user.id)}
                  className={`p-2 rounded-lg ${user.isActive ? 'text-success' : 'text-gray-400'}`}
                >
                  {user.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="p-12 text-center">
            <Filter className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-[14px] text-gray-900" style={{ fontWeight: 500 }}>Aucun utilisateur trouve</p>
          </div>
        )}
      </div>
    </div>
  );
}
