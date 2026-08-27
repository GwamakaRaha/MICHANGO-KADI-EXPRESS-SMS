import React, { useState } from 'react';
import { Payment, Contributor, PaymentMethod, EventModel } from '../types';
import { formatTZS } from '../utils';
import { Receipt, Plus, Search, Calendar, User, CreditCard, Share2 } from 'lucide-react';

interface PaymentsViewProps {
  payments: Payment[];
  contributors: Contributor[];
  currentEvent?: EventModel;
  event?: EventModel;
  onRecordPayment: (payment: Omit<Payment, 'id' | 'eventId'>) => void;
  isOpenRecordModal?: boolean;
  onCloseRecordModal?: () => void;
}

export const PaymentsView: React.FC<PaymentsViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-white">Hakuna tukio lililochaguliwa.</div>;
  const {
    payments,
    contributors,
    onRecordPayment,
    isOpenRecordModal = false,
    onCloseRecordModal,
  } = props;
  const [showModal, setShowModal] = useState(isOpenRecordModal);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form fields
  const [selectedContributorId, setSelectedContributorId] = useState(contributors[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('M-Pesa');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');

  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);

  const filteredPayments = payments.filter(p => {
    const contributor = contributors.find(c => c.id === p.contributorId);
    const name = contributor?.name || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           (p.reference && p.reference.toLowerCase().includes(searchTerm.toLowerCase())) ||
           p.method.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContributorId || !amount) return;

    onRecordPayment({
      contributorId: selectedContributorId,
      amount: Number(amount),
      date: new Date().toISOString().split('T')[0],
      method,
      reference: reference || undefined,
      notes: notes || undefined,
      recordedBy: 'Joseph Maka',
    });

    setAmount('');
    setReference('');
    setNotes('');
    setShowModal(false);
    if (onCloseRecordModal) onCloseRecordModal();
  };

  const handleShareReceipt = (pay: Payment) => {
    const contributor = contributors.find(c => c.id === pay.contributorId);
    const contributorName = contributor?.name || 'Mchangiaji';
    const text = `🧾 *UTHIBITISHO WA MALIPO (RECEIPT)*\n` +
      `📍 *${currentEvent.name}*\n\n` +
      `Habari ${contributorName}, tunathibitisha kupokea mchango wako:\n\n` +
      `💰 *Kiasi:* ${formatTZS(pay.amount)}\n` +
      `📅 *Tarehe:* ${pay.date}\n` +
      `💳 *Njia ya Malipo:* ${pay.method}\n` +
      (pay.reference ? `🔖 *Rejea (Ref):* ${pay.reference}\n` : '') +
      `\nAsante sana kwa mchango na ushirikiano wako mkubwa! 🙏✨\n\n_Kadi Express Mchango_`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Malipo (Payment Ledger)</h1>
          <p className="text-xs text-gray-400 mt-1">Rekodi na ufuatilie kila shilingi iliyopokelewa kwa {currentEvent.name}.</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-[#F58220] hover:bg-[#E07218] text-white text-xs font-bold px-5 py-3 rounded-xl shadow-lg shadow-[#F58220]/25 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Rekodi Malipo Mapya
        </button>
      </div>

      {/* Summary Banner */}
      <div className="bg-[#0B1B2D] border border-gray-800 p-6 rounded-3xl shadow-xl flex items-center justify-between">
        <div>
          <span className="text-xs text-gray-400 block">Jumla ya Fedha Zilizopokelewa</span>
          <p className="text-3xl font-extrabold text-emerald-400 mt-1">{formatTZS(totalCollected)}</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
          <Receipt className="w-6 h-6" />
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-[#0B1B2D] border border-gray-800 rounded-2xl p-4 flex items-center shadow-lg">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Tafuta kwa jina la mchangiaji, namba ya rejea, njia..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#07111F] border border-gray-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#F58220]"
          />
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-[#0B1B2D] border border-gray-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#07111F]/80 border-b border-gray-800 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                <th className="py-4 px-6">Tarehe</th>
                <th className="py-4 px-4">Mchangiaji</th>
                <th className="py-4 px-4">Njia ya Malipo</th>
                <th className="py-4 px-4">Kiasi</th>
                <th className="py-4 px-4">Rejea (Reference)</th>
                <th className="py-4 px-4">Imeandikwa Na</th>
                <th className="py-4 px-6 text-right">Vitendo (Risiti)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-xs">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500">
                    Hakuna malipo yaliyorekodiwa bado.
                  </td>
                </tr>
              ) : (
                filteredPayments.map(pay => {
                  const contributor = contributors.find(c => c.id === pay.contributorId);
                  return (
                    <tr key={pay.id} className="hover:bg-gray-800/40 transition">
                      <td className="py-4 px-6 text-gray-300 font-medium">{pay.date}</td>
                      <td className="py-4 px-4 font-semibold text-white">{contributor?.name || 'Mchangiaji'}</td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 bg-[#07111F] border border-gray-800 rounded-lg text-[11px] text-[#D8AA45] font-medium">
                          {pay.method}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-bold text-emerald-400">{formatTZS(pay.amount)}</td>
                      <td className="py-4 px-4 text-gray-400 font-mono">{pay.reference || '—'}</td>
                      <td className="py-4 px-4 text-gray-400">{pay.recordedBy}</td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleShareReceipt(pay)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ml-auto shadow-md"
                          title="Shiriki Risiti kupitia WhatsApp"
                        >
                          <Share2 className="w-3.5 h-3.5" /> Shiriki Risiti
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

      {/* Record Payment Modal */}
      {(showModal || isOpenRecordModal) && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0B1B2D] border border-gray-700 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-1">Rekodi Malipo Mapya</h3>
            <p className="text-xs text-gray-400 mb-6">Weka kiasi kilichopokelewa kutoka kwa mchangiaji.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Chagua Mchangiaji *</label>
                <select
                  value={selectedContributorId}
                  onChange={(e) => setSelectedContributorId(e.target.value)}
                  className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                >
                  {contributors.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone}) — Ahadi: {c.pledgedAmount.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Kiasi Kilicholipwa (TSh) *</label>
                  <input
                    type="number"
                    required
                    placeholder="100000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">Njia ya Malipo *</label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                  >
                    <option value="Cash">Cash (Pesa Taslimu)</option>
                    <option value="M-Pesa">M-Pesa</option>
                    <option value="Airtel Money">Airtel Money</option>
                    <option value="Mixx by Yas">Mixx by Yas</option>
                    <option value="HaloPesa">HaloPesa</option>
                    <option value="Bank">Bank Deposit</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Namba ya Uthibitisho / Rejea (Reference - Mf. M-Pesa Code)</label>
                <input
                  type="text"
                  placeholder="Mf. 9H821JH72"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Maelezo (Notes)</label>
                <textarea
                  rows={2}
                  placeholder="Mf. Awamu ya kwanza..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    if (onCloseRecordModal) onCloseRecordModal();
                  }}
                  className="bg-[#07111F] hover:bg-gray-800 text-gray-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition"
                >
                  Ghairi
                </button>
                <button
                  type="submit"
                  className="bg-[#F58220] hover:bg-[#E07218] text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg transition"
                >
                  Hifadhi Malipo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
