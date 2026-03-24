import React, { useState } from 'react';
import {
  Search, Building2, CheckCircle2, XCircle, Eye, Clock,
  MapPin, Phone, Mail, FileText, User, X, Filter
} from 'lucide-react';
import {
  mockPharmacies, getPharmacyStatusColor, getPharmacyStatusLabel,
  formatDate, type PharmacyStatus, type Pharmacy
} from '../../data/mock-data';

export function PharmacyValidation() {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>(mockPharmacies);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<PharmacyStatus | 'all'>('all');
  const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const filtered = pharmacies.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.city.toLowerCase().includes(search.toLowerCase()) ||
      p.owner.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const counts = {
    all: pharmacies.length,
    pending: pharmacies.filter(p => p.status === 'pending').length,
    approved: pharmacies.filter(p => p.status === 'approved').length,
    rejected: pharmacies.filter(p => p.status === 'rejected').length,
  };

  const handleApprove = (id: string) => {
    setPharmacies(prev => prev.map(p => p.id === id ? { ...p, status: 'approved' as PharmacyStatus } : p));
    setSelectedPharmacy(null);
    setActionMsg('Pharmacie approuvée avec succès');
    setTimeout(() => setActionMsg(''), 3000);
  };

  const handleReject = (id: string) => {
    setPharmacies(prev => prev.map(p => p.id === id ? { ...p, status: 'rejected' as PharmacyStatus } : p));
    setShowRejectModal(false);
    setSelectedPharmacy(null);
    setRejectReason('');
    setActionMsg('Pharmacie rejetée');
    setTimeout(() => setActionMsg(''), 3000);
  };

  const statusFilters = [
    { value: 'all' as const, label: 'Toutes' },
    { value: 'pending' as const, label: 'En attente' },
    { value: 'approved' as const, label: 'Approuvées' },
    { value: 'rejected' as const, label: 'Rejetées' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px]" style={{ fontWeight: 600 }}>Gestion des pharmacies</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">Validez et gérez les pharmacies inscrites sur la plateforme</p>
      </div>

      {actionMsg && (
        <div className="bg-success-bg border border-green-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
          <p className="text-[13px] text-success" style={{ fontWeight: 500 }}>{actionMsg}</p>
        </div>
      )}

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, ville ou propriétaire..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-[13px]"
          />
        </div>
        <div className="flex gap-2">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] whitespace-nowrap transition-colors border ${
                statusFilter === f.value
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-gray-200 bg-white text-gray-500 hover:bg-gray-50'
              }`}
              style={{ fontWeight: statusFilter === f.value ? 600 : 500 }}
            >
              {f.label}
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                statusFilter === f.value ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'
              }`} style={{ fontWeight: 600 }}>
                {counts[f.value]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Pharmacies table/list */}
      <div className="bg-white rounded-xl border border-gray-200">
        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-5 py-3 text-left text-[11px] text-gray-500" style={{ fontWeight: 600 }}>PHARMACIE</th>
                <th className="px-5 py-3 text-left text-[11px] text-gray-500" style={{ fontWeight: 600 }}>PROPRIÉTAIRE</th>
                <th className="px-5 py-3 text-left text-[11px] text-gray-500" style={{ fontWeight: 600 }}>VILLE</th>
                <th className="px-5 py-3 text-center text-[11px] text-gray-500" style={{ fontWeight: 600 }}>DOCUMENTS</th>
                <th className="px-5 py-3 text-center text-[11px] text-gray-500" style={{ fontWeight: 600 }}>STATUT</th>
                <th className="px-5 py-3 text-center text-[11px] text-gray-500" style={{ fontWeight: 600 }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((ph) => {
                const statusColors = getPharmacyStatusColor(ph.status);
                return (
                  <tr key={ph.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                          <Building2 className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <span className="text-[13px] text-gray-900" style={{ fontWeight: 500 }}>{ph.name}</span>
                          <p className="text-[11px] text-gray-400">{formatDate(ph.createdAt)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-600">{ph.owner}</td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-600">{ph.city}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="text-[12px] text-gray-600 bg-gray-100 px-2 py-1 rounded-md">{ph.documentsCount} doc(s)</span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] ${statusColors.bg} ${statusColors.text}`} style={{ fontWeight: 500 }}>
                        {getPharmacyStatusLabel(ph.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setSelectedPharmacy(ph)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Voir détail"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {ph.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(ph.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-success hover:bg-success-bg transition-colors"
                              title="Approuver"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => { setSelectedPharmacy(ph); setShowRejectModal(true); }}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-danger hover:bg-danger-bg transition-colors"
                              title="Rejeter"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {filtered.map((ph) => {
            const statusColors = getPharmacyStatusColor(ph.status);
            return (
              <div key={ph.id} className="p-4" onClick={() => setSelectedPharmacy(ph)}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <span className="text-[13px] text-gray-900" style={{ fontWeight: 500 }}>{ph.name}</span>
                      <p className="text-[12px] text-gray-500">{ph.owner}</p>
                    </div>
                  </div>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] ${statusColors.bg} ${statusColors.text}`} style={{ fontWeight: 500 }}>
                    {getPharmacyStatusLabel(ph.status)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-3 text-[12px] text-gray-400">
                  <span>{ph.city} - {formatDate(ph.createdAt)}</span>
                  {ph.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={(e) => { e.stopPropagation(); handleApprove(ph.id); }}
                        className="px-2 py-1 bg-success-bg text-success rounded-lg text-[11px]" style={{ fontWeight: 500 }}>
                        Approuver
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); setSelectedPharmacy(ph); setShowRejectModal(true); }}
                        className="px-2 py-1 bg-danger-bg text-danger rounded-lg text-[11px]" style={{ fontWeight: 500 }}>
                        Rejeter
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="p-12 text-center">
            <Filter className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-[14px] text-gray-900" style={{ fontWeight: 500 }}>Aucune pharmacie trouvée</p>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selectedPharmacy && !showRejectModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[16px] text-gray-900" style={{ fontWeight: 600 }}>Détail pharmacie</h3>
              <button onClick={() => setSelectedPharmacy(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-[15px] text-gray-900" style={{ fontWeight: 600 }}>{selectedPharmacy.name}</h4>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] ${getPharmacyStatusColor(selectedPharmacy.status).bg} ${getPharmacyStatusColor(selectedPharmacy.status).text}`} style={{ fontWeight: 500 }}>
                    {getPharmacyStatusLabel(selectedPharmacy.status)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <User className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Propriétaire</span>
                  </div>
                  <p className="text-[13px] text-gray-900">{selectedPharmacy.owner}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Ville</span>
                  </div>
                  <p className="text-[13px] text-gray-900">{selectedPharmacy.city}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Téléphone</span>
                  </div>
                  <p className="text-[13px] text-gray-900">{selectedPharmacy.phone}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Email</span>
                  </div>
                  <p className="text-[13px] text-gray-900">{selectedPharmacy.email}</p>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Adresse</span>
                </div>
                <p className="text-[13px] text-gray-900">{selectedPharmacy.address}, {selectedPharmacy.city}</p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Horaires</span>
                </div>
                <p className="text-[13px] text-gray-900">{selectedPharmacy.openingHours}</p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <FileText className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-[11px] text-gray-400" style={{ fontWeight: 500 }}>Document justificatif ({selectedPharmacy.documentsCount})</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                    <FileText className="w-4 h-4 text-gray-400" />
                    <span className="text-[12px] text-gray-600">Papier_professionnel_legalise.pdf</span>
                    <button className="ml-auto text-[11px] text-blue-600" style={{ fontWeight: 500 }}>Voir</button>
                  </div>
                </div>
              </div>
            </div>

            {selectedPharmacy.status === 'pending' && (
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowRejectModal(true)}
                  className="flex-1 py-2.5 bg-white border border-red-200 text-danger rounded-xl hover:bg-danger-bg text-[13px]"
                  style={{ fontWeight: 500 }}
                >
                  Rejeter
                </button>
                <button
                  onClick={() => handleApprove(selectedPharmacy.id)}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 text-[13px]"
                  style={{ fontWeight: 600 }}
                >
                  Approuver
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reject modal */}
      {showRejectModal && selectedPharmacy && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6">
            <div className="w-12 h-12 bg-danger-bg rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-6 h-6 text-danger" />
            </div>
            <h3 className="text-[16px] text-gray-900 text-center mb-2" style={{ fontWeight: 600 }}>Rejeter cette pharmacie ?</h3>
            <p className="text-[13px] text-gray-500 text-center mb-4">
              Indiquez le motif du rejet pour <strong>{selectedPharmacy.name}</strong>
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Motif du rejet..."
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-red-500 resize-none h-24 mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => { setShowRejectModal(false); }}
                className="flex-1 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 text-[13px]"
                style={{ fontWeight: 500 }}
              >
                Annuler
              </button>
              <button
                onClick={() => handleReject(selectedPharmacy.id)}
                className="flex-1 py-2.5 bg-danger text-white rounded-xl hover:bg-red-700 text-[13px]"
                style={{ fontWeight: 600 }}
              >
                Rejeter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}