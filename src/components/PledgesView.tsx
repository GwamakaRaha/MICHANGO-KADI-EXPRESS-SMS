import React, { useState } from 'react';
import { Contributor, Payment, EventModel } from '../types';
import { formatTZS, calculateContributorStats } from '../utils';
import { HandCoins, Search, Edit3, ShieldAlert, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

interface PledgesViewProps {
  contributors: Contributor[];
  payments: Payment[];
  currentEvent?: EventModel;
  event?: EventModel;
  onUpdatePledge: (contributorId: string, newAmount: number, reason: string) => void;
}

export const PledgesView: React.FC<PledgesViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;
  const { contributors, payments, onUpdatePledge } = props;
  const [searchTerm, setSearchTerm] = useState('');
  const [editingContributor, setEditingContributor] = useState<Contributor | null>(null);
  const [newPledgeVal, setNewPledgeVal] = useState('');
  const [editReason, setEditReason] = useState('');

  const totalPledged = contributors.reduce((sum, c) => sum + c.pledgedAmount, 0);
  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const outstandingPledges = Math.max(0, totalPledged - totalCollected);

  const filtered = (contributors || []).filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.phone.includes(searchTerm)
  );

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContributor) return;
    const amount = Number(newPledgeVal);
    if (isNaN(amount)) return;

    onUpdatePledge(editingContributor.id, amount, editReason || 'Mabadiliko ya ahadi yaliyoombwa na kamati');
    setEditingContributor(null);
    setNewPledgeVal('');
    setEditReason('');
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Ahadi (Pledges Management)</h1>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Fuatilia na udhibiti ahadi zote zilizotolewa kwa {currentEvent.name}.</p>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 rounded-3xl shadow-xl">
          <span className="text-xs text-slate-600 dark:text-gray-400 block">Jumla ya Ahadi</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{formatTZS(totalPledged)}</p>
          <span className="text-[11px] text-[#D8AA45] mt-2 block">Kutoka kwa wachangiaji {contributors.length}</span>
        </div>
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 rounded-3xl shadow-xl">
          <span className="text-xs text-slate-600 dark:text-gray-400 block">Zilizolipwa (Collected)</span>
          <p className="text-2xl font-extrabold text-emerald-400 mt-1">{formatTZS(totalCollected)}</p>
          <span className="text-[11px] text-emerald-400 mt-2 block">Imeshokea kwenye mfuko</span>
        </div>
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 rounded-3xl shadow-xl">
          <span className="text-xs text-slate-600 dark:text-gray-400 block">Salio la Ahadi (Outstanding)</span>
          <p className="text-2xl font-extrabold text-amber-400 mt-1">{formatTZS(outstandingPledges)}</p>
          <span className="text-[11px] text-amber-400 mt-2 block">Kiasi kinachosubiri kulipwa</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-2xl p-4 flex items-center shadow-lg">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-600 dark:text-gray-400" />
          <input
            type="text"
            placeholder="Tafuta mchangiaji kwa jina au simu..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#F58220]"
          />
        </div>
      </div>

      {/* Pledges Table */}
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#07111F]/80 border-b border-slate-200 dark:border-gray-800 text-[11px] font-semibold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="py-4 px-6">Mchangiaji</th>
                <th className="py-4 px-4">Kundi</th>
                <th className="py-4 px-4">Ahadi ya Awali</th>
                <th className="py-4 px-4">Zilizolipwa</th>
                <th className="py-4 px-4">Salio</th>
                <th className="py-4 px-6 text-right">Badilisha Ahadi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-xs">
              {(filtered || []).map(c => {
                const stats = calculateContributorStats(c.id, payments, c.pledgedAmount);
                return (
                  <tr key={c.id} className="hover:bg-slate-200 dark:hover:bg-gray-800/40 transition">
                    <td className="py-4 px-6 font-semibold text-slate-900 dark:text-white">
                      {c.name}
                      <span className="block text-[11px] text-slate-600 dark:text-gray-400 font-normal">{c.phone}</span>
                    </td>
                    <td className="py-4 px-4 text-slate-700 dark:text-gray-300">{c.category}</td>
                    <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">{formatTZS(c.pledgedAmount)}</td>
                    <td className="py-4 px-4 font-bold text-emerald-400">{formatTZS(stats.totalPaid)}</td>
                    <td className="py-4 px-4 font-bold text-amber-400">{formatTZS(stats.balance)}</td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => {
                          setEditingContributor(c);
                          setNewPledgeVal(c.pledgedAmount.toString());
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#07111F] hover:bg-[#F58220] hover:text-slate-900 dark:text-white text-slate-700 dark:text-gray-300 transition text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Hariri Ahadi
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Pledge Modal */}
      {editingContributor && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl max-w-md w-full p-5 sm:p-7 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1">Badilisha Ahadi ya {editingContributor.name}</h3>
            <p className="text-xs text-slate-600 dark:text-gray-400 mb-5 sm:mb-6">Mabadiliko yote ya ahadi yatawekwa kwenye kumbukumbu ya ukaguzi (audit trail).</p>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Kiasi Kipya cha Ahadi (TSh)</label>
                <input
                  type="number"
                  required
                  value={newPledgeVal}
                  onChange={(e) => setNewPledgeVal(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Sababu ya Mabadiliko (Reason) *</label>
                <input
                  type="text"
                  required
                  placeholder="Mf. Ameongeza ahadi yake wenyewe"
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 sm:gap-3 pt-4 border-t border-slate-200 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setEditingContributor(null)}
                  className="w-full sm:w-auto bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition text-center"
                >
                  Ghairi
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg transition text-center"
                >
                  Hifadhi Mabadiliko
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
