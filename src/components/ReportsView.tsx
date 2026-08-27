import React from 'react';
import { EventModel, Contributor, Payment } from '../types';
import { formatTZS, calculateContributorStats } from '../utils';
import { FileText, Download, Printer, CheckCircle2 } from 'lucide-react';

interface ReportsViewProps {
  currentEvent?: EventModel;
  event?: EventModel;
  contributors: Contributor[];
  payments: Payment[];
  budget?: any[];
}

export const ReportsView: React.FC<ReportsViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-white">Hakuna tukio lililochaguliwa.</div>;
  const { contributors, payments } = props;
  const totalPledged = contributors.reduce((sum, c) => sum + c.pledgedAmount, 0);
  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const outstanding = Math.max(0, totalPledged - totalCollected);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Ripoti za Tukio (Reports)</h1>
          <p className="text-xs text-gray-400 mt-1">Tazama na pakua ripoti kamili za fedha na michango ya {currentEvent.name}.</p>
        </div>

        <button
          onClick={handlePrint}
          className="bg-[#0B1B2D] hover:bg-[#122740] border border-gray-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition flex items-center gap-2"
        >
          <Printer className="w-4 h-4 text-[#D8AA45]" /> Chapisha / PDF
        </button>
      </div>

      {/* Report Summary Card */}
      <div className="bg-[#0B1B2D] border border-gray-800 p-8 rounded-3xl shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
          <div>
            <h3 className="text-xl font-bold text-white">Ripoti Rasmi ya Fedha na Michango</h3>
            <p className="text-xs text-gray-400 mt-1">{currentEvent.name} • Tarehe: {new Date().toLocaleDateString()}</p>
          </div>
          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold rounded-full">
            Rasmi
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-[#07111F] p-4 rounded-2xl border border-gray-800">
            <span className="text-xs text-gray-400 block">Lengo (Target)</span>
            <p className="text-lg font-bold text-white mt-1">{formatTZS(currentEvent.targetAmount)}</p>
          </div>
          <div className="bg-[#07111F] p-4 rounded-2xl border border-gray-800">
            <span className="text-xs text-gray-400 block">Ahadi Zote</span>
            <p className="text-lg font-bold text-[#D8AA45] mt-1">{formatTZS(totalPledged)}</p>
          </div>
          <div className="bg-[#07111F] p-4 rounded-2xl border border-gray-800">
            <span className="text-xs text-gray-400 block">Zilizokusanywa</span>
            <p className="text-lg font-bold text-emerald-400 mt-1">{formatTZS(totalCollected)}</p>
          </div>
          <div className="bg-[#07111F] p-4 rounded-2xl border border-gray-800">
            <span className="text-xs text-gray-400 block">Salio la Ahadi</span>
            <p className="text-lg font-bold text-amber-400 mt-1">{formatTZS(outstanding)}</p>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Muhtasari wa Wachangiaji</h4>
          <div className="bg-[#07111F] border border-gray-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 uppercase text-[10px]">
                  <th className="py-3 px-4">Jina la Mchangiaji</th>
                  <th className="py-3 px-4">Kundi</th>
                  <th className="py-3 px-4">Ahadi</th>
                  <th className="py-3 px-4">Imelipwa</th>
                  <th className="py-3 px-4">Salio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {contributors.map(c => {
                  const stats = calculateContributorStats(c.id, payments, c.pledgedAmount);
                  return (
                    <tr key={c.id} className="hover:bg-gray-800/40">
                      <td className="py-3 px-4 font-semibold text-white">{c.name}</td>
                      <td className="py-3 px-4 text-gray-300">{c.category}</td>
                      <td className="py-3 px-4 font-bold text-white">{formatTZS(c.pledgedAmount)}</td>
                      <td className="py-3 px-4 font-bold text-emerald-400">{formatTZS(stats.totalPaid)}</td>
                      <td className="py-3 px-4 font-bold text-amber-400">{formatTZS(stats.balance)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
