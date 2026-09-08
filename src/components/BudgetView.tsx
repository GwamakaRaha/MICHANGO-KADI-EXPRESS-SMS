import React, { useState } from 'react';
import { BudgetItem, EventModel, Payment } from '../types';
import { formatTZS } from '../utils';
import { PieChart, Plus, DollarSign, TrendingDown, ArrowUpRight } from 'lucide-react';

interface BudgetViewProps {
  budget: BudgetItem[];
  payments?: Payment[];
  currentEvent?: EventModel;
  event?: EventModel;
  onAddBudgetItem: (item: Omit<BudgetItem, 'id' | 'eventId'>) => void;
  onDeleteBudgetItem?: (id: string) => void;
}

export const BudgetView: React.FC<BudgetViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;
  const { budget, payments = [], onAddBudgetItem } = props;
  const [showModal, setShowModal] = useState(false);
  const [category, setCategory] = useState<'Venue' | 'Food' | 'Decoration' | 'Photography' | 'Transport' | 'Entertainment' | 'Printing' | 'Other'>('Venue');
  const [title, setTitle] = useState('');
  const [plannedAmount, setPlannedAmount] = useState('');
  const [notes, setNotes] = useState('');

  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalPlannedExpenses = budget.reduce((sum, b) => sum + b.plannedAmount, 0);
  const totalActualExpenses = budget.reduce((sum, b) => sum + b.actualAmount, 0);
  const fundingGap = totalPlannedExpenses - totalCollected;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !plannedAmount) return;

    onAddBudgetItem({
      category,
      title,
      plannedAmount: Number(plannedAmount) || 0,
      actualAmount: 0,
      notes: notes || undefined,
    });

    setTitle('');
    setPlannedAmount('');
    setNotes('');
    setShowModal(false);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Bajeti ya Tukio (Event Budget)</h1>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Simamia matumizi na pima pengo la kifedha la {currentEvent.name}.</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-5 py-3 rounded-xl shadow-lg shadow-[#F58220]/25 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Ongeza Matumizi Mapya
        </button>
      </div>

      {/* Budget Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 rounded-3xl shadow-xl">
          <span className="text-xs text-slate-600 dark:text-gray-400 block">Jumla ya Matumizi Yaliyopangwa</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{formatTZS(totalPlannedExpenses)}</p>
        </div>
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 rounded-3xl shadow-xl">
          <span className="text-xs text-slate-600 dark:text-gray-400 block">Fedha Zilizokusanywa</span>
          <p className="text-2xl font-extrabold text-emerald-400 mt-1">{formatTZS(totalCollected)}</p>
        </div>
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 rounded-3xl shadow-xl">
          <span className="text-xs text-slate-600 dark:text-gray-400 block">Pengo la Kifedha (Funding Gap)</span>
          <p className={`text-2xl font-extrabold mt-1 ${fundingGap > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
            {formatTZS(fundingGap)}
          </p>
        </div>
      </div>

      {/* Budget Table */}
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#07111F]/80 border-b border-slate-200 dark:border-gray-800 text-[11px] font-semibold text-slate-600 dark:text-gray-400 uppercase tracking-wider">
                <th className="py-4 px-6">Kundi (Category)</th>
                <th className="py-4 px-4">Maelezo ya Matumizi</th>
                <th className="py-4 px-4">Kiasi Kilichopangwa</th>
                <th className="py-4 px-4">Zilizolipwa (Actual)</th>
                <th className="py-4 px-6 text-right">Hali</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-xs">
              {budget.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-500">
                    Hakuna bajeti iliyowekwa bado.
                  </td>
                </tr>
              ) : (
                (budget || []).map(item => (
                  <tr key={item.id} className="hover:bg-slate-200 dark:hover:bg-gray-800/40 transition">
                    <td className="py-4 px-6 font-semibold text-slate-900 dark:text-white">
                      <span className="px-2.5 py-1 bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 rounded-lg text-[11px] text-[#D8AA45]">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-700 dark:text-gray-200">
                      {item.title}
                      {item.notes && <span className="block text-[10px] text-slate-600 dark:text-gray-400">{item.notes}</span>}
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">{formatTZS(item.plannedAmount)}</td>
                    <td className="py-4 px-4 font-bold text-emerald-400">{formatTZS(item.actualAmount)}</td>
                    <td className="py-4 px-6 text-right">
                      <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded-full">
                        Inasubiri
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Budget Item Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-700/80 rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1">Ongeza Matumizi Mapya kwenye Bajeti</h3>
            <p className="text-xs text-slate-600 dark:text-gray-400 mb-5 sm:mb-6">Weka makadirio ya gharama za tukio.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Kundi (Category)</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  >
                    <option value="Venue">Venue (Ukumbi)</option>
                    <option value="Food">Food (Chakula na Vinywaji)</option>
                    <option value="Decoration">Decoration (Mapambo)</option>
                    <option value="Photography">Photography (Picha na Video)</option>
                    <option value="Transport">Transport (Usafiri)</option>
                    <option value="Entertainment">Entertainment (Burudani)</option>
                    <option value="Printing">Printing (Kadi na Mabango)</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Kasi Iliyopangwa (TSh) *</label>
                  <input
                    type="number"
                    required
                    placeholder="2500000"
                    value={plannedAmount}
                    onChange={(e) => setPlannedAmount(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Jina / Maelezo ya Gharama *</label>
                <input
                  type="text"
                  required
                  placeholder="Mf. Malipo ya Viti na Meza"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Maelezo ya Ziada (Notes)</label>
                <input
                  type="text"
                  placeholder="Mf. Linapaswa kulipwa ifikapo..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 sm:gap-3 pt-4 border-t border-slate-200 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-full sm:w-auto bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition text-center"
                >
                  Ghairi
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg transition text-center"
                >
                  Hifadhi Bajeti
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
