import React, { useState } from 'react';
import { Contributor, Payment, ContributorCategory, EventModel } from '../types';
import { formatTZS, calculateContributorStats, formatPhoneNumber, normalizePhoneNumber } from '../utils';
import { Search, Plus, Upload, Download, FileSpreadsheet, CheckCircle2, AlertTriangle, ChevronRight, Filter, Phone, Mail, MapPin, X } from 'lucide-react';

interface ContributorsViewProps {
  contributors: Contributor[];
  payments: Payment[];
  currentEvent?: EventModel;
  event?: EventModel;
  onAddContributor: (contributor: Omit<Contributor, 'id' | 'eventId' | 'createdAt'>) => void;
  onImportContributors?: (imported: any[]) => void;
  onImportBatch?: (imported: any[]) => void;
  onSelectContributor: (contributor: Contributor) => void;
  onUpdateContributor?: (contributor: Contributor) => void;
  onDeleteContributor?: (id: string) => void;
  onRecordPaymentClick?: (contributor: Contributor) => void;
}

export const ContributorsView: React.FC<ContributorsViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;
  const {
    contributors,
    payments,
    onAddContributor,
    onImportContributors,
    onSelectContributor,
  } = props;
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  
  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingContributor, setEditingContributor] = useState<Contributor | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  
  // New Contributor Form
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newCategory, setNewCategory] = useState<ContributorCategory>('Friends');
  const [newPledgedAmount, setNewPledgedAmount] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState(false);

  React.useEffect(() => {
    if (editingContributor) {
      setNewName(editingContributor.name);
      setNewPhone(editingContributor.phone);
      setNewEmail(editingContributor.email || '');
      setNewLocation(editingContributor.location || '');
      setNewCategory(editingContributor.category);
      setNewPledgedAmount(editingContributor.pledgedAmount.toString());
      setNewNotes(editingContributor.notes || '');
    } else {
      setNewName('');
      setNewPhone('');
      setNewEmail('');
      setNewLocation('');
      setNewCategory('Friends');
      setNewPledgedAmount('');
      setNewNotes('');
    }
  }, [editingContributor]);


  // Import text / CSV
  const [importText, setImportText] = useState('');
  const [importPreview, setImportPreview] = useState<any[]>([]);

  // Filtered contributors
  const filteredContributors = (contributors || []).filter(c => {
    const stats = calculateContributorStats(c.id, payments, c.pledgedAmount);
    
    const searchLower = searchTerm.trim().toLowerCase();
    const searchDigits = searchTerm.replace(/\D/g, '');
    
    const matchesName = c.name.toLowerCase().includes(searchLower);
    const matchesPhone = searchDigits ? c.phone.replace(/\D/g, '').includes(searchDigits) : c.phone.toLowerCase().includes(searchLower);
    const matchesLocation = Boolean(c.location && c.location.toLowerCase().includes(searchLower));
    
    const matchesSearch = !searchLower || matchesName || matchesPhone || matchesLocation;
    const matchesCategory = categoryFilter === 'All' || c.category === categoryFilter;
    
    let matchesStatus = true;
    if (statusFilter === 'Paid') matchesStatus = stats.status === 'Paid';
    if (statusFilter === 'Partial') matchesStatus = stats.status === 'Partial';
    if (statusFilter === 'Not Paid') matchesStatus = stats.status === 'Not Paid';

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const [saveError, setSaveError] = useState<string | null>(null);

  const handlePhoneChange = (phone: string) => {
    setNewPhone(phone);
    const cleanInput = normalizePhoneNumber(phone);
    const exists = contributors.some(c => {
      if (editingContributor && c.id === editingContributor.id) return false;
      const cPhone = c.phone ? normalizePhoneNumber(c.phone) : '';
      return cleanInput && cPhone && (cPhone === cleanInput || cPhone.includes(cleanInput) || cleanInput.includes(cPhone));
    });
    setDuplicateWarning(exists);
  };

  const handleSaveContributor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone) return;

    const normalizedPhone = normalizePhoneNumber(newPhone);
    const cleanName = newName.trim().toLowerCase();

    // Strict validation step to prevent duplicate contributor record for current event
    const duplicateConflict = contributors.find(c => {
      if (editingContributor && c.id === editingContributor.id) return false;
      const cPhone = c.phone ? normalizePhoneNumber(c.phone) : '';
      const cName = c.name ? c.name.trim().toLowerCase() : '';
      const phoneMatch = normalizedPhone && cPhone && (cPhone === normalizedPhone || cPhone.includes(normalizedPhone) || normalizedPhone.includes(cPhone));
      const nameMatch = cleanName && cName && cName === cleanName;
      return phoneMatch || nameMatch;
    });

    if (duplicateConflict) {
      setSaveError(`Mchangiaji mwenye namba ya simu (${duplicateConflict.phone}) au jina (${duplicateConflict.name}) tayari yupo katika tukio hili. Tafadhali tumia taarifa za kipekee au sasisha aliyepo.`);
      return;
    }
    setSaveError(null);

    if (editingContributor) {
      if (props.onUpdateContributor) {
        props.onUpdateContributor({
          ...editingContributor,
          name: newName,
          phone: normalizedPhone,
          email: newEmail || undefined,
          location: newLocation || undefined,
          category: newCategory,
          pledgedAmount: Number(newPledgedAmount) || 0,
          notes: newNotes || undefined,
        });
      }
    } else {
      onAddContributor({
        name: newName,
        phone: normalizedPhone,
        email: newEmail || undefined,
        location: newLocation || undefined,
        category: newCategory,
        pledgedAmount: Number(newPledgedAmount) || 0,
        notes: newNotes || undefined,
      });
    }

    // Reset form
    setNewName('');
    setNewPhone('');
    setNewEmail('');
    setNewLocation('');
    setNewCategory('Friends');
    setNewPledgedAmount('');
    setNewNotes('');
    setDuplicateWarning(false);
    setSaveError(null);
    setShowAddModal(false);
    setEditingContributor(null);
  };

  const handleParseImport = () => {
    const lines = importText.split('\n').filter(l => l.trim().length > 0);
    const parsed = (lines || []).map((line, idx) => {
      const parts = line.split(',').map(p => p.trim());
      const name = parts[0] || '';
      const rawPhone = parts[1] || '';
      const phone = normalizePhoneNumber(rawPhone);
      const pledgedAmount = Number(parts[2]) || 0;
      const paidAmount = Number(parts[3]) || 0;
      const category = (parts[4] as ContributorCategory) || 'Community';
      const notes = parts[5] || '';

      const isDuplicate = contributors.some(c => normalizePhoneNumber(c.phone) === phone);
      const isValid = Boolean(name && phone);
      const requiresAttention = !isValid || isDuplicate;

      return {
        id: `imp-${idx}`,
        name,
        phone,
        pledgedAmount,
        paidAmount,
        category,
        notes,
        valid: isValid,
        duplicate: isDuplicate,
        requiresAttention
      };
    });

    setImportPreview(parsed);
  };

  const handleConfirmImport = () => {
    const validRows = (importPreview || []).filter(p => p && p.valid).map(p => ({
      name: p.name,
      phone: normalizePhoneNumber(p.phone),
      category: p.category,
      pledgedAmount: p.pledgedAmount,
      notes: 'Imported via CSV'
    }));
    if (onImportContributors) {
      onImportContributors(validRows);
    } else if (props.onImportBatch) {
      props.onImportBatch(validRows);
    }
    setShowImportModal(false);
    setImportText('');
    setImportPreview([]);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Wachangiaji (Contributors)</h1>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Simamia orodha ya wote waliotoa ahadi na michango kwa {currentEvent?.name || 'Tukio'}.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="bg-white dark:bg-[#0B1B2D] hover:bg-slate-100 dark:hover:bg-[#122740] border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition flex items-center gap-2"
          >
            <Upload className="w-4 h-4 text-[#D8AA45]" /> Import Excel/CSV
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-[#F58220]/25 transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Ongeza Mchangiaji
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-lg">
        <div className="relative w-full md:w-96 flex items-center">
          <Search className="absolute left-3.5 w-4 h-4 text-slate-600 dark:text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Tafuta kwa jina, simu, au mahali..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl pl-10 pr-9 py-2.5 text-xs text-slate-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#F58220] transition"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 p-1 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white transition rounded-full hover:bg-slate-200 dark:hover:bg-gray-800"
              title="Futa utafutaji"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          {(searchTerm || statusFilter !== 'All' || categoryFilter !== 'All') && (
            <span className="text-[11px] font-medium text-slate-600 dark:text-gray-400 bg-slate-50 dark:bg-[#07111F] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-gray-800">
              Matokeo: <strong className="text-[#F58220] font-mono">{filteredContributors.length}</strong> / {contributors.length}
            </span>
          )}

          <div className="flex items-center gap-2">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
            >
              <option value="All">Hali Zote (All Status)</option>
              <option value="Paid">Waliomaliza (Paid)</option>
              <option value="Partial">Waliolipa Nusu (Partial)</option>
              <option value="Not Paid">Hawajalipa (Not Paid)</option>
            </select>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
            >
              <option value="All">Makundi Yote (Categories)</option>
              <option value="Family">Family (Familia)</option>
              <option value="Friends">Friends (Marafiki)</option>
              <option value="Work">Work (Kazini)</option>
              <option value="Church">Church (Kanisani)</option>
              <option value="Community">Community</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Contributors Table */}
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#07111F]/80 border-b border-slate-200 dark:border-gray-800 text-[11px] font-semibold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="py-4 px-6">Mchangiaji</th>
                <th className="py-4 px-4">Kundi</th>
                <th className="py-4 px-4">Ahadi</th>
                <th className="py-4 px-4">Zilizolipwa</th>
                <th className="py-4 px-4">Salio</th>
                <th className="py-4 px-4">Hali</th>
                <th className="py-4 px-6 text-right">Vitendo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-xs">
              {filteredContributors.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500">
                    Hakuna wachangiaji waliopatikana. Anza kuongeza wachangiaji wako au upload CSV.
                  </td>
                </tr>
              ) : (
                (filteredContributors || []).map((c, idx) => {
                  const stats = calculateContributorStats(c.id, payments, c.pledgedAmount);
                  return (
                    <tr 
                      key={c.id || `fallback-con-${idx}-${Math.random()}`} 
                      onClick={() => onSelectContributor(c)}
                      className="hover:bg-slate-200 dark:hover:bg-gray-800/40 transition cursor-pointer group"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#F58220]/10 text-[#F58220] font-bold flex items-center justify-center text-xs shrink-0">
                            {c?.name?.charAt(0) || "?"}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white group-hover:text-[#F58220] transition">{c.name}</p>
                            <p className="text-[11px] text-slate-600 dark:text-gray-400 flex items-center gap-1 mt-0.5">
                              <Phone className="w-3 h-3 text-gray-500" /> {formatPhoneNumber(c.phone)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 rounded-lg text-[11px] text-slate-700 dark:text-gray-300 font-medium">
                          {c.category}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">
                        {formatTZS(c.pledgedAmount)}
                      </td>
                      <td className="py-4 px-4 font-bold text-emerald-400">
                        {formatTZS(stats.totalPaid)}
                      </td>
                      <td className="py-4 px-4 font-bold text-amber-400">
                        {formatTZS(stats.balance)}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          stats.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          stats.status === 'Partial' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          stats.status === 'No Pledge' ? 'bg-gray-800 text-slate-600 dark:text-gray-400' :
                          'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {stats.status === 'Paid' ? 'Amemaliza' :
                           stats.status === 'Partial' ? 'Amelipa Nusu' :
                           stats.status === 'No Pledge' ? 'Hajatoa Ahadi' : 'Hajalipa'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={(e) => { e.stopPropagation(); setEditingContributor(c); setShowAddModal(true); }} className="p-2 rounded-lg bg-slate-50 dark:bg-[#07111F] text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white hover:bg-blue-600 transition" title="Hariri">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); if (props.onDeleteContributor) props.onDeleteContributor(c.id); }} className="p-2 rounded-lg bg-slate-50 dark:bg-[#07111F] text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white hover:bg-red-600 transition" title="Futa">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                          </button>
                          <button className="p-2 rounded-lg bg-slate-50 dark:bg-[#07111F] text-slate-600 dark:text-gray-400 group-hover:text-slate-900 dark:text-white group-hover:bg-[#F58220] transition">
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Contributor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1">
              {editingContributor ? 'Hariri Mchangiaji' : 'Ongeza Mchangiaji Mpya'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-gray-400 mb-5 sm:mb-6">Weka taarifa za mchangiaji na ahadi yake kwa {currentEvent?.name || 'Tukio'}.</p>

            <form onSubmit={handleSaveContributor} className="space-y-4">
              {saveError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2 text-xs text-rose-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{saveError}</span>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Jina Kamili *</label>
                <input
                  type="text"
                  required
                  placeholder="Mf. Amina Hassan"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Namba ya Simu * (+255...)</label>
                <input
                  type="text"
                  required
                  placeholder="0712 345 678"
                  value={newPhone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
                {duplicateWarning && (
                  <p className="text-[11px] text-amber-400 mt-1 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Namba hii ya simu tayari ipo kwenye orodha ya tukio hili!
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Kundi (Category)</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ContributorCategory)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  >
                    <option value="Family">Family (Familia)</option>
                    <option value="Friends">Friends (Marafiki)</option>
                    <option value="Work">Work (Kazini)</option>
                    <option value="Church">Church (Kanisani)</option>
                    <option value="Community">Community</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Kiasi cha Ahadi (TSh)</label>
                  <input
                    type="number"
                    placeholder="500000"
                    value={newPledgedAmount}
                    onChange={(e) => setNewPledgedAmount(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Barua Pepe (Email - Si lazima)</label>
                  <input
                    type="email"
                    placeholder="amina@gmail.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Mahali (Location)</label>
                  <input
                    type="text"
                    placeholder="Kinondoni, Dar"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Maelezo (Notes)</label>
                <textarea
                  rows={2}
                  placeholder="Maelezo mafupi..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                ></textarea>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 sm:gap-3 pt-4 border-t border-slate-200 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingContributor(null); }}
                  className="w-full sm:w-auto bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition text-center"
                >
                  Ghairi
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-[#F58220]/25 transition text-center"
                >
                  Hifadhi Mchangiaji
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import Excel/CSV Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-300 dark:border-gray-700 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Import Wachangiaji (CSV/Excel)</h3>
            <p className="text-xs text-slate-600 dark:text-gray-400 mb-6">Weka data kwa muundo wa: Jina, Namba ya Simu, Kiasi cha Ahadi (kila mstari kwa mchangiaji mmoja).</p>

            <div className="space-y-4">
              <div>
                <textarea
                  rows={5}
                  placeholder="Amina Hassan, 0712111222, 500000&#10;Joseph Mallya, 0754333444, 300000"
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl p-3.5 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#F58220]"
                ></textarea>
              </div>

              <button
                onClick={handleParseImport}
                className="w-full bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 border border-slate-300 dark:border-gray-700 text-[#F58220] text-xs font-bold py-2.5 rounded-xl transition"
              >
                Hakiki Data (Preview Import)
              </button>

              {importPreview.length > 0 && (
                <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-xl border border-slate-200 dark:border-gray-800 space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center text-xs pb-2 border-b border-slate-200 dark:border-gray-800">
                    <div className="bg-white dark:bg-[#0B1B2D] p-2 rounded-lg">
                      <p className="text-slate-600 dark:text-gray-400 text-[10px]">Detected</p>
                      <p className="font-bold text-slate-900 dark:text-white">{importPreview.length}</p>
                    </div>
                    <div className="bg-white dark:bg-[#0B1B2D] p-2 rounded-lg">
                      <p className="text-slate-600 dark:text-gray-400 text-[10px]">Valid</p>
                      <p className="font-bold text-emerald-400">{(importPreview || []).filter(p => p.valid && !p.duplicate).length}</p>
                    </div>
                    <div className="bg-white dark:bg-[#0B1B2D] p-2 rounded-lg">
                      <p className="text-slate-600 dark:text-gray-400 text-[10px]">Requires Attention</p>
                      <p className="font-bold text-amber-400">{(importPreview || []).filter(p => p.requiresAttention).length}</p>
                    </div>
                  </div>

                  <div className="max-h-40 overflow-y-auto space-y-1.5">
                    {(importPreview || []).map((row, idx) => (
                      <div key={`preview-${idx}`} className="flex items-center justify-between text-xs text-slate-700 dark:text-gray-300 py-1.5 px-2 bg-white dark:bg-[#0B1B2D]/50 rounded-lg border border-slate-200 dark:border-gray-800/80">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                            {row.name || '<Jina Halipo>'} 
                            <span className="text-[10px] text-slate-600 dark:text-gray-400">({row.phone || '<Simu Halipo>'})</span>
                          </p>
                          {row.duplicate && (
                            <span className="text-[10px] text-amber-400 flex items-center gap-0.5 mt-0.5">
                              ⚠️ Namba ya simu tayari ipo kwenye mfumo (Duplicate)
                            </span>
                          )}
                          {!row.valid && (
                            <span className="text-[10px] text-red-400 flex items-center gap-0.5 mt-0.5">
                              ❌ Jina au Simu haijakamilika
                            </span>
                          )}
                        </div>
                        <span className="font-bold text-[#D8AA45] shrink-0">{formatTZS(row.pledgedAmount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition"
                >
                  Funga
                </button>
                <button
                  onClick={handleConfirmImport}
                  disabled={importPreview.length === 0}
                  className="bg-[#F58220] hover:bg-[#E07218] disabled:opacity-50 text-slate-900 dark:text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg transition"
                >
                  Thibitisha & Hifadhi ({importPreview.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
