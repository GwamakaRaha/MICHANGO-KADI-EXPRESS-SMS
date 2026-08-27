import React, { useState } from 'react';
import { Contributor, Payment, ContributorCategory, EventModel } from '../types';
import { formatTZS, calculateContributorStats, formatPhoneNumber } from '../utils';
import { Search, Plus, Upload, Download, FileSpreadsheet, CheckCircle2, AlertTriangle, ChevronRight, Filter, Phone, Mail, MapPin } from 'lucide-react';

interface ContributorsViewProps {
  contributors: Contributor[];
  payments: Payment[];
  currentEvent?: EventModel;
  event?: EventModel;
  onAddContributor: (contributor: Omit<Contributor, 'id' | 'eventId' | 'createdAt'>) => void;
  onImportContributors: (imported: any[]) => void;
  onSelectContributor: (contributor: Contributor) => void;
}

export const ContributorsView: React.FC<ContributorsViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-white">Hakuna tukio lililochaguliwa.</div>;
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

  // Import text / CSV
  const [importText, setImportText] = useState('');
  const [importPreview, setImportPreview] = useState<any[]>([]);

  // Filtered contributors
  const filteredContributors = contributors.filter(c => {
    const stats = calculateContributorStats(c.id, payments, c.pledgedAmount);
    
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.phone.includes(searchTerm) || 
                          (c.location && c.location.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = categoryFilter === 'All' || c.category === categoryFilter;
    
    let matchesStatus = true;
    if (statusFilter === 'Paid') matchesStatus = stats.status === 'Paid';
    if (statusFilter === 'Partial') matchesStatus = stats.status === 'Partial';
    if (statusFilter === 'Not Paid') matchesStatus = stats.status === 'Not Paid';

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handlePhoneChange = (phone: string) => {
    setNewPhone(phone);
    const exists = contributors.some(c => c.phone.replace(/\s+/g, '') === phone.replace(/\s+/g, ''));
    setDuplicateWarning(exists);
  };

  const handleSaveContributor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone) return;

    onAddContributor({
      name: newName,
      phone: newPhone,
      email: newEmail || undefined,
      location: newLocation || undefined,
      category: newCategory,
      pledgedAmount: Number(newPledgedAmount) || 0,
      notes: newNotes || undefined,
    });

    // Reset form
    setNewName('');
    setNewPhone('');
    setNewEmail('');
    setNewLocation('');
    setNewCategory('Friends');
    setNewPledgedAmount('');
    setNewNotes('');
    setDuplicateWarning(false);
    setShowAddModal(false);
  };

  const handleParseImport = () => {
    const lines = importText.split('\n').filter(l => l.trim().length > 0);
    const parsed = lines.map((line, idx) => {
      const parts = line.split(',').map(p => p.trim());
      const name = parts[0] || '';
      const phone = parts[1] || '';
      const pledgedAmount = Number(parts[2]) || 0;
      const paidAmount = Number(parts[3]) || 0;
      const category = (parts[4] as ContributorCategory) || 'Community';
      const notes = parts[5] || '';

      const isDuplicate = contributors.some(c => c.phone.replace(/\s+/g, '') === phone.replace(/\s+/g, ''));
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
    const validRows = importPreview.filter(p => p && p.valid).map(p => ({
      name: p.name,
      phone: p.phone,
      category: p.category,
      pledgedAmount: p.pledgedAmount,
      notes: 'Imported via CSV'
    }));
    onImportContributors(validRows);
    setShowImportModal(false);
    setImportText('');
    setImportPreview([]);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Wachangiaji (Contributors)</h1>
          <p className="text-xs text-gray-400 mt-1">Simamia orodha ya wote waliotoa ahadi na michango kwa {currentEvent.name}.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="bg-[#0B1B2D] hover:bg-[#122740] border border-gray-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition flex items-center gap-2"
          >
            <Upload className="w-4 h-4 text-[#D8AA45]" /> Import Excel/CSV
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-[#F58220] hover:bg-[#E07218] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-[#F58220]/25 transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Ongeza Mchangiaji
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-[#0B1B2D] border border-gray-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-lg">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Tafuta kwa jina, simu, mahali..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#07111F] border border-gray-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#F58220]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#07111F] border border-gray-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F58220]"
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
            className="bg-[#07111F] border border-gray-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F58220]"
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

      {/* Contributors Table */}
      <div className="bg-[#0B1B2D] border border-gray-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#07111F]/80 border-b border-gray-800 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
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
                filteredContributors.map(c => {
                  const stats = calculateContributorStats(c.id, payments, c.pledgedAmount);
                  return (
                    <tr 
                      key={c.id} 
                      onClick={() => onSelectContributor(c)}
                      className="hover:bg-gray-800/40 transition cursor-pointer group"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#F58220]/10 text-[#F58220] font-bold flex items-center justify-center text-xs shrink-0">
                            {c.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-white group-hover:text-[#F58220] transition">{c.name}</p>
                            <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                              <Phone className="w-3 h-3 text-gray-500" /> {formatPhoneNumber(c.phone)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 bg-[#07111F] border border-gray-800 rounded-lg text-[11px] text-gray-300 font-medium">
                          {c.category}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-bold text-white">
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
                          stats.status === 'No Pledge' ? 'bg-gray-800 text-gray-400' :
                          'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {stats.status === 'Paid' ? 'Amemaliza' :
                           stats.status === 'Partial' ? 'Amelipa Nusu' :
                           stats.status === 'No Pledge' ? 'Hajatoa Ahadi' : 'Hajalipa'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button className="p-2 rounded-lg bg-[#07111F] text-gray-400 group-hover:text-white group-hover:bg-[#F58220] transition">
                          <ChevronRight className="w-4 h-4" />
                        </button>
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
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0B1B2D] border border-gray-700 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-1">Ongeza Mchangiaji Mpya</h3>
            <p className="text-xs text-gray-400 mb-6">Weka taarifa za mchangiaji na ahadi yake kwa {currentEvent.name}.</p>

            <form onSubmit={handleSaveContributor} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Jina Kamili *</label>
                <input
                  type="text"
                  required
                  placeholder="Mf. Amina Hassan"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Namba ya Simu * (+255...)</label>
                <input
                  type="text"
                  required
                  placeholder="0712 345 678"
                  value={newPhone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                />
                {duplicateWarning && (
                  <p className="text-[11px] text-amber-400 mt-1 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Namba hii ya simu tayari ipo kwenye orodha ya tukio hili!
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Kundi (Category)</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ContributorCategory)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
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
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Kiasi cha Ahadi (TSh)</label>
                  <input
                    type="number"
                    placeholder="500000"
                    value={newPledgedAmount}
                    onChange={(e) => setNewPledgedAmount(e.target.value)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Barua Pepe (Email - Si lazima)</label>
                  <input
                    type="email"
                    placeholder="amina@gmail.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Mahali (Location)</label>
                  <input
                    type="text"
                    placeholder="Kinondoni, Dar"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Maelezo (Notes)</label>
                <textarea
                  rows={2}
                  placeholder="Maelezo mafupi..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="bg-[#07111F] hover:bg-gray-800 text-gray-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition"
                >
                  Ghairi
                </button>
                <button
                  type="submit"
                  className="bg-[#F58220] hover:bg-[#E07218] text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-[#F58220]/25 transition"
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
          <div className="bg-[#0B1B2D] border border-gray-700 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-1">Import Wachangiaji (CSV/Excel)</h3>
            <p className="text-xs text-gray-400 mb-6">Weka data kwa muundo wa: Jina, Namba ya Simu, Kiasi cha Ahadi (kila mstari kwa mchangiaji mmoja).</p>

            <div className="space-y-4">
              <div>
                <textarea
                  rows={5}
                  placeholder="Amina Hassan, 0712111222, 500000&#10;Joseph Mallya, 0754333444, 300000"
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  className="w-full bg-[#07111F] border border-gray-700 rounded-xl p-3.5 text-xs text-white font-mono focus:outline-none focus:border-[#F58220]"
                ></textarea>
              </div>

              <button
                onClick={handleParseImport}
                className="w-full bg-[#07111F] hover:bg-gray-800 border border-gray-700 text-[#F58220] text-xs font-bold py-2.5 rounded-xl transition"
              >
                Hakiki Data (Preview Import)
              </button>

              {importPreview.length > 0 && (
                <div className="bg-[#07111F] p-4 rounded-xl border border-gray-800 space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center text-xs pb-2 border-b border-gray-800">
                    <div className="bg-[#0B1B2D] p-2 rounded-lg">
                      <p className="text-gray-400 text-[10px]">Detected</p>
                      <p className="font-bold text-white">{importPreview.length}</p>
                    </div>
                    <div className="bg-[#0B1B2D] p-2 rounded-lg">
                      <p className="text-gray-400 text-[10px]">Valid</p>
                      <p className="font-bold text-emerald-400">{importPreview.filter(p => p.valid && !p.duplicate).length}</p>
                    </div>
                    <div className="bg-[#0B1B2D] p-2 rounded-lg">
                      <p className="text-gray-400 text-[10px]">Requires Attention</p>
                      <p className="font-bold text-amber-400">{importPreview.filter(p => p.requiresAttention).length}</p>
                    </div>
                  </div>

                  <div className="max-h-40 overflow-y-auto space-y-1.5">
                    {importPreview.map((row, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs text-gray-300 py-1.5 px-2 bg-[#0B1B2D]/50 rounded-lg border border-gray-800/80">
                        <div>
                          <p className="font-semibold text-white flex items-center gap-1.5">
                            {row.name || '<Jina Halipo>'} 
                            <span className="text-[10px] text-gray-400">({row.phone || '<Simu Halipo>'})</span>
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
                  className="bg-[#07111F] hover:bg-gray-800 text-gray-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition"
                >
                  Funga
                </button>
                <button
                  onClick={handleConfirmImport}
                  disabled={importPreview.length === 0}
                  className="bg-[#F58220] hover:bg-[#E07218] disabled:opacity-50 text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg transition"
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
