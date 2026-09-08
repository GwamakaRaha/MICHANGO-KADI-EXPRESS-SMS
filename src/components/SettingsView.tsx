import React, { useState } from 'react';
import { EventModel, PaymentMethod } from '../types';
import { Settings, Save, CheckCircle2, DollarSign, Calendar, CreditCard } from 'lucide-react';

interface SettingsViewProps {
  currentEvent?: EventModel;
  event?: EventModel;
  onUpdateEvent: (updated: EventModel) => void;
  onDeleteEvent?: (id: string) => void;
}

const ALL_PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'M-Pesa', 'Airtel Money', 'Mixx by Yas', 'HaloPesa', 'Bank', 'Cheque', 'Other'];

export const SettingsView: React.FC<SettingsViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;
  const { onUpdateEvent, onDeleteEvent } = props;

  const [name, setName] = useState(currentEvent.name);
  const [date, setDate] = useState(currentEvent.date);
  const [location, setLocation] = useState(currentEvent.location);
  const [targetAmount, setTargetAmount] = useState(currentEvent.targetAmount.toString());
  const [currency, setCurrency] = useState(currentEvent.currency || 'TZS');
  const [deadline, setDeadline] = useState(currentEvent.deadline || '');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(currentEvent.paymentMethods || ['Cash', 'M-Pesa', 'Airtel Money', 'Bank']);
  const [saved, setSaved] = useState(false);

  const toggleMethod = (method: PaymentMethod) => {
    if (paymentMethods.includes(method)) {
      if (paymentMethods.length > 1) {
        setPaymentMethods((paymentMethods || []).filter(m => m !== method));
      }
    } else {
      setPaymentMethods([...paymentMethods, method]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateEvent({
      name,
      date,
      location,
      targetAmount: Number(targetAmount) || currentEvent.targetAmount,
      currency,
      deadline: deadline || undefined,
      paymentMethods,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Mipangilio ya Tukio na Michango</h1>
        <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Simamia malengo, sarafu, tarehe ya mwisho na njia za malipo za {currentEvent.name}.</p>
      </div>

      {saved && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-2xl flex items-center gap-3 text-emerald-400 text-xs font-semibold">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          Mabadiliko yamehifadhiwa kwa mafanikio!
        </div>
      )}

      <div className="space-y-6">
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 sm:p-8 rounded-3xl shadow-xl">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#F58220]" /> Taarifa za Msingi za Tukio
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Jina la Tukio *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Tarehe ya Tukio *</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Mahali (Location) *</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>
            </div>

            <hr className="border-slate-200 dark:border-gray-800 my-4" />

            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#F58220]" /> Mipangilio ya Mchango (Contribution Settings)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Lengo la Mchango (TSh)</label>
                <input
                  type="number"
                  placeholder="20000000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">Mfano: TSh 20,000,000</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Sarafu (Currency)</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
                >
                  <option value="TZS">TZS (TSh)</option>
                  <option value="USD">USD ($)</option>
                  <option value="KES">KES (KSh)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1">Tarehe ya Mwisho ya Mchango (Contribution Deadline)</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-300 dark:border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
              />
              <span className="text-[10px] text-gray-500 mt-1 block">Hiari: Inatumika kwa makumbusho ya SMS za tarehe ya mwisho.</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                <CreditCard className="w-3.5 h-3.5 text-[#F58220]" /> Njia za Malipo Zinazokubaliwa (Payment Methods)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(ALL_PAYMENT_METHODS || []).map((method) => {
                  const enabled = paymentMethods.includes(method);
                  return (
                    <button
                      type="button"
                      key={method}
                      onClick={() => toggleMethod(method)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-semibold border text-left transition flex items-center justify-between ${
                        enabled
                          ? 'bg-[#F58220]/10 border-[#F58220] text-slate-900 dark:text-white'
                          : 'bg-slate-50 dark:bg-[#07111F] border-slate-200 dark:border-gray-800 text-slate-600 dark:text-gray-400 hover:border-slate-300 dark:border-gray-700'
                      }`}
                    >
                      <span>{method}</span>
                      <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${enabled ? 'bg-[#F58220] text-white' : 'border border-slate-300 dark:border-gray-700'}`}>
                        {enabled ? '✓' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-6 py-3 rounded-xl shadow-lg shadow-[#F58220]/25 transition flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Hifadhi Mabadiliko
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

