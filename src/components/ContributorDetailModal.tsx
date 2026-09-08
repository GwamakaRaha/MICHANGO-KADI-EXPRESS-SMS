import React from 'react';
import { Contributor, Payment, EventModel } from '../types';
import { formatTZS, calculateContributorStats, formatPhoneNumber } from '../utils';
import { X, Phone, Mail, MapPin, Receipt, MessageSquare, TrendingUp, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';

interface ContributorDetailModalProps {
  contributor: Contributor;
  payments: Payment[];
  currentEvent?: EventModel;
  onClose: () => void;
  onRecordPaymentClick?: (contributorId: string) => void;
  onSendSmsClick?: (contributor: Contributor) => void;
  onUpdate?: (updated: Contributor) => void;
}

export const ContributorDetailModal: React.FC<ContributorDetailModalProps> = ({
  contributor,
  payments,
  currentEvent,
  onClose,
  onRecordPaymentClick = (_id?: string) => {},
  onSendSmsClick = (_c?: Contributor) => {},
}) => {
  const stats = calculateContributorStats(contributor.id, payments, contributor.pledgedAmount);
  const contributorPayments = (payments || []).filter(p => p.contributorId === contributor.id);

  const handleWhatsAppShare = () => {
    const text = `Habari ${contributor?.name || 'Mchangiaji'}, hii ni taarifa ya mchango wako kwa ajili ya ${currentEvent?.name || 'Tukio'}.\n\n• Ahadi yako: TSh ${((contributor?.pledgedAmount) ?? 0).toLocaleString()}\n• Umeshalipa: TSh ${((stats.totalPaid) ?? 0).toLocaleString()}\n• Salio lililosalia: TSh ${((stats.balance) ?? 0).toLocaleString()}\n\nAhsante sana kwa ushirikiano wako! 🙏`;
    const url = `https://wa.me/${contributor.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-300 dark:border-gray-700 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-slate-50 dark:bg-[#07111F] text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Profile */}
        <div className="flex items-start gap-4 mb-6 pb-6 border-b border-slate-200 dark:border-gray-800">
          <div className="w-14 h-14 rounded-2xl bg-[#F58220] text-white font-extrabold flex items-center justify-center text-2xl shadow-lg">
            {contributor?.name?.charAt(0) || "?"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{contributor.name}</h2>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                stats.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                stats.status === 'Partial' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              }`}>
                {stats.status === 'Paid' ? 'Amemaliza' : stats.status === 'Partial' ? 'Amelipa Nusu' : 'Hajalipa'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-gray-400 flex items-center gap-3 mt-1.5">
              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-[#F58220]" /> {formatPhoneNumber(contributor.phone)}</span>
              {contributor.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-gray-500" /> {contributor.location}</span>}
            </p>
          </div>
        </div>

        {/* Contribution Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800">
            <span className="text-[11px] text-slate-600 dark:text-gray-400 block">Ahadi (Pledged)</span>
            <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1">{formatTZS(contributor.pledgedAmount)}</p>
          </div>
          <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800">
            <span className="text-[11px] text-slate-600 dark:text-gray-400 block">Zilizolipwa (Paid)</span>
            <p className="text-base sm:text-lg font-bold text-emerald-400 mt-1">{formatTZS(stats.totalPaid)}</p>
          </div>
          <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800">
            <span className="text-[11px] text-slate-600 dark:text-gray-400 block">Salio (Balance)</span>
            <p className="text-base sm:text-lg font-bold text-amber-400 mt-1">{formatTZS(stats.balance)}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <button
            onClick={() => {
              onClose();
              onRecordPaymentClick(contributor.id);
            }}
            className="bg-emerald-600 hover:bg-emerald-500 text-slate-900 dark:text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-emerald-600/20"
          >
            <Receipt className="w-4 h-4" /> Rekodi Malipo Mapya
          </button>
          <button
            onClick={() => onSendSmsClick(contributor)}
            className="bg-white dark:bg-[#0B1B2D] hover:bg-slate-200 dark:hover:bg-gray-800 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition flex items-center gap-2"
          >
            <MessageSquare className="w-4 h-4 text-[#D8AA45]" /> Tuma SMS Kikumbusho
          </button>
          <button
            onClick={handleWhatsAppShare}
            className="bg-white dark:bg-[#0B1B2D] hover:bg-emerald-900/30 border border-emerald-500/40 text-emerald-400 text-xs font-semibold px-4 py-2.5 rounded-xl transition flex items-center gap-2"
          >
            <TrendingUp className="w-4 h-4" /> Shiriki WhatsApp
          </button>
        </div>

        {/* Payment History Timeline */}
        <div>
          <h3 className="text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider mb-4">Historia ya Malipo</h3>
          <div className="space-y-3">
            {contributorPayments.length === 0 ? (
              <p className="text-xs text-gray-500 italic py-4 text-center bg-slate-50 dark:bg-[#07111F] rounded-xl">Hakuna malipo yaliyorekodiwa bado kwa mchangiaji huyu.</p>
            ) : (
              (contributorPayments || []).map(pay => (
                <div key={pay.id} className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">Malipo ya {pay.method}</p>
                      <p className="text-[11px] text-slate-600 dark:text-gray-400">{pay.date} • Rej: {pay.reference || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-emerald-400">+{formatTZS(pay.amount)}</p>
                    <span className="text-[10px] text-gray-500">Imeandikwa na {pay.recordedBy}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
