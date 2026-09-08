import React, { useState } from 'react';
import { EventModel, Contributor, Payment, BudgetItem, CommitteeMember, ContributorCategory } from '../types';
import { formatTZS, calculateContributorStats } from '../utils';
import { Printer, Copy, Check, FileText, Share2, Users, Wallet, Calendar, Filter, Layers, CheckCircle2, Building2 } from 'lucide-react';

interface ReportsViewProps {
  currentEvent?: EventModel;
  event?: EventModel;
  contributors: Contributor[];
  payments: Payment[];
  budget?: BudgetItem[];
  committee?: CommitteeMember[];
  totalPledged?: number;
  totalPaid?: number;
  totalBalance?: number;
}

export const ReportsView: React.FC<ReportsViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) {
    return (
      <div className="p-8 text-[#07111F] min-h-[400px] flex items-center justify-center">
        <p className="text-slate-600 dark:text-gray-400 font-medium text-sm">Hakuna tukio lililochaguliwa.</p>
      </div>
    );
  }

  const {
    contributors = [],
    payments = [],
    budget = [],
    committee = [],
  } = props;

  const [activeReportMode, setActiveReportMode] = useState<'a4_print' | 'whatsapp' | 'interactive'>('a4_print');
  const [filterCategory, setFilterCategory] = useState<ContributorCategory | 'All'>('All');
  const [filterStatus, setFilterStatus] = useState<'All' | 'Outstanding' | 'Paid'>('All');
  const [meetingTitle, setMeetingTitle] = useState<string>('Taarifa ya Mkutano wa Kamati');
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  // Financial calculations
  const totalTarget = currentEvent.targetAmount || 0;
  const calcTotalPledged = contributors.reduce((sum, c) => sum + (c.pledgedAmount || 0), 0);
  const calcTotalCollected = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const calcTotalOutstanding = Math.max(0, calcTotalPledged - calcTotalCollected);
  const progressPercent = totalTarget > 0 ? Math.min(100, Math.round((calcTotalCollected / totalTarget) * 100)) : 0;
  const pledgePercent = totalTarget > 0 ? Math.min(100, Math.round((calcTotalPledged / totalTarget) * 100)) : 0;

  // Key Committee Leaders
  const chairperson = committee.find(m => m.role === 'CHAIRPERSON') || committee[0];
  const treasurer = committee.find(m => m.role === 'TREASURER') || committee[1];
  const secretary = committee.find(m => m.role === 'SECRETARY') || committee[2];

  // Category Breakdown Aggregation
  const categories: ContributorCategory[] = ['Family', 'Friends', 'Work', 'Church', 'Community', 'Other'];
  const categoryStats = categories.map(cat => {
    const catCons = contributors.filter(c => c.category === cat);
    const catPledged = catCons.reduce((sum, c) => sum + (c.pledgedAmount || 0), 0);
    const catPaid = catCons.reduce((sum, c) => {
      const stats = calculateContributorStats(c.id, payments, c.pledgedAmount);
      return sum + stats.totalPaid;
    }, 0);
    const catBalance = Math.max(0, catPledged - catPaid);
    return {
      category: cat,
      count: catCons.length,
      pledged: catPledged,
      paid: catPaid,
      balance: catBalance
    };
  }).filter(cs => cs.count > 0);

  // Filtered contributors list for report
  const filteredContributors = contributors.filter(c => {
    if (filterCategory !== 'All' && c.category !== filterCategory) return false;
    const stats = calculateContributorStats(c.id, payments, c.pledgedAmount);
    if (filterStatus === 'Outstanding' && stats.balance <= 0) return false;
    if (filterStatus === 'Paid' && stats.balance > 0) return false;
    return true;
  });

  // Handle native A4 browser print
  const handlePrint = () => {
    window.print();
  };

  // Format WhatsApp Group Text Handout
  const generateWhatsAppHandout = () => {
    const todayStr = new Date().toLocaleDateString('sw-TZ', { year: 'numeric', month: 'long', day: 'numeric' });
    let text = `📋 *${meetingTitle.toUpperCase()}*\n`;
    text += `*TUKIO:* ${currentEvent.name}\n`;
    text += `*TAREHE:* ${todayStr}\n`;
    text += `-----------------------------------\n\n`;
    text += `🎯 *Lengo Kuu (Target):* ${formatTZS(totalTarget)}\n`;
    text += `📝 *Jumla ya Ahadi:* ${formatTZS(calcTotalPledged)} (${pledgePercent}%)\n`;
    text += `💰 *Zilizokusanywa:* ${formatTZS(calcTotalCollected)} (${progressPercent}%)\n`;
    text += `⏳ *Salio la Ahadi:* ${formatTZS(calcTotalOutstanding)}\n\n`;

    text += `📊 *UCHANGANUZI KWA MAKUNDI:*\n`;
    categoryStats.forEach(cs => {
      text += `• *${cs.category}:* ${cs.count} watu | Ahadi: ${formatTZS(cs.pledged)} | Paid: ${formatTZS(cs.paid)}\n`;
    });

    text += `\n👥 *ORODHA YA WACHANGIAJI (${filteredContributors.length}):*\n`;
    filteredContributors.slice(0, 15).forEach((c, idx) => {
      const stats = calculateContributorStats(c.id, payments, c.pledgedAmount);
      const statusIcon = stats.balance === 0 ? '✅' : '⏳';
      text += `${idx + 1}. ${c.name} - ${formatTZS(c.pledgedAmount)} (${statusIcon} Salio: ${formatTZS(stats.balance)})\n`;
    });

    if (filteredContributors.length > 15) {
      text += `...na wengine ${filteredContributors.length - 15} wamejumuishwa kwenye taarifa kamili.\n`;
    }

    text += `\n-----------------------------------\n`;
    text += `*Kadi Express Mchango* • Mfumo wa Taarifa za Kamati 🙏✨`;
    return text;
  };

  const handleCopyWhatsApp = () => {
    const text = generateWhatsAppHandout();
    navigator.clipboard.writeText(text);
    setCopiedWhatsApp(true);
    setTimeout(() => setCopiedWhatsApp(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Dynamic CSS Print Media Rules for A4 Paper */}
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
            font-family: ui-sans-serif, system-ui, sans-serif !important;
          }
          .no-print {
            display: none !important;
          }
          #a4-handout-report {
            background: white !important;
            color: black !important;
            box-shadow: none !important;
            border: none !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            font-size: 11pt !important;
          }
          .page-break {
            page-break-after: always;
          }
          @page {
            size: A4 portrait;
            margin: 15mm;
          }
        }
      `}</style>

      {/* Top Header & View Mode Selector (Screen Only) */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-[#0B1B2D]/80 border border-slate-200 dark:border-gray-800 p-4 sm:p-6 rounded-2xl sm:rounded-3xl backdrop-blur-md shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Ripoti & Meeting Handouts</h1>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-[#D8AA45]/15 text-[#D8AA45] border border-[#D8AA45]/30 font-mono">
              A4 Swahili Format
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">
            Tengeneza Taarifa za Kamati za A4 tayari kwa kuchapishwa (Print) au kushiriki kwenye vikundi vya WhatsApp.
          </p>
        </div>

        {/* Action & Mode Selector Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-slate-50 dark:bg-[#07111F] p-1 rounded-xl border border-slate-200 dark:border-gray-800 flex items-center gap-1">
            <button
              onClick={() => setActiveReportMode('a4_print')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${activeReportMode === 'a4_print' ? 'bg-[#F58220] text-white shadow' : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white'}`}
            >
              <FileText className="w-3.5 h-3.5" /> A4 Handout
            </button>
            <button
              onClick={() => setActiveReportMode('whatsapp')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${activeReportMode === 'whatsapp' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white'}`}
            >
              <Share2 className="w-3.5 h-3.5" /> WhatsApp Text
            </button>
            <button
              onClick={() => setActiveReportMode('interactive')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${activeReportMode === 'interactive' ? 'bg-[#D8AA45] text-slate-900 dark:text-white shadow' : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white'}`}
            >
              <Layers className="w-3.5 h-3.5" /> Skrini Interactive
            </button>
          </div>

          <button
            onClick={handlePrint}
            className="bg-[#F58220] hover:bg-[#E07218] text-slate-900 dark:text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-[#F58220]/20 active:scale-95"
          >
            <Printer className="w-4 h-4" /> Chapisha / Hifadhi PDF (A4)
          </button>
        </div>
      </div>

      {/* Filter Options Bar (Screen Only) */}
      <div className="no-print bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-gray-400 font-semibold">
            <Filter className="w-3.5 h-3.5 text-[#F58220]" />
            <span>Kipengele cha Mkutano:</span>
          </div>
          <input
            type="text"
            value={meetingTitle}
            onChange={(e) => setMeetingTitle(e.target.value)}
            placeholder="Kichwa cha Mkutano..."
            className="bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220] w-64"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <span className="text-slate-600 dark:text-gray-400 mr-2 font-semibold">Kundi:</span>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as any)}
              className="bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
            >
              <option value="All">Makundi Yote</option>
              <option value="Family">Familia</option>
              <option value="Friends">Marafiki</option>
              <option value="Work">Kazini</option>
              <option value="Church">Kanisani</option>
              <option value="Community">Jamii</option>
              <option value="Other">Mengineyo</option>
            </select>
          </div>

          <div>
            <span className="text-slate-600 dark:text-gray-400 mr-2 font-semibold">Hali:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#F58220]"
            >
              <option value="All">Wachangiaji Wote</option>
              <option value="Outstanding">Wanaodaiwa Salio</option>
              <option value="Paid">Waliomaliza Kulipa</option>
            </select>
          </div>
        </div>
      </div>

      {/* VIEW MODE 1: WHATSAPP TEXT GENERATOR */}
      {activeReportMode === 'whatsapp' && (
        <div className="no-print bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 rounded-3xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Share2 className="w-5 h-5 text-emerald-400" /> WhatsApp Handout Generator
            </h3>
            <button
              onClick={handleCopyWhatsApp}
              className="bg-emerald-600 hover:bg-emerald-500 text-slate-900 dark:text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-emerald-600/25 active:scale-95"
            >
              {copiedWhatsApp ? (
                <>
                  <Check className="w-4 h-4" /> Imenakiliwa kwenye Clipboard!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Nakili Taarifa ya WhatsApp
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-slate-600 dark:text-gray-400">
            Ujumbe huu umeandaliwa maalum kwa ajili ya kutumwa kwenye kundi la WhatsApp la kamati ili kutoa mrejesho wa haraka.
          </p>

          <pre className="bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 p-4 rounded-2xl text-xs text-emerald-300 font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto selection:bg-emerald-500 selection:text-black">
            {generateWhatsAppHandout()}
          </pre>
        </div>
      )}

      {/* VIEW MODE 2: INTERACTIVE DASHBOARD */}
      {activeReportMode === 'interactive' && (
        <div className="no-print bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 rounded-3xl shadow-xl space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800">
              <span className="text-xs text-slate-600 dark:text-gray-400 block">Lengo Kuu (Target)</span>
              <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{formatTZS(totalTarget)}</p>
            </div>
            <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800">
              <span className="text-xs text-slate-600 dark:text-gray-400 block">Ahadi Zote ({pledgePercent}%)</span>
              <p className="text-xl font-extrabold text-[#D8AA45] mt-1">{formatTZS(calcTotalPledged)}</p>
            </div>
            <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800">
              <span className="text-xs text-slate-600 dark:text-gray-400 block">Zilizokusanywa ({progressPercent}%)</span>
              <p className="text-xl font-extrabold text-emerald-400 mt-1">{formatTZS(calcTotalCollected)}</p>
            </div>
            <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800">
              <span className="text-xs text-slate-600 dark:text-gray-400 block">Salio Linalodaiwa</span>
              <p className="text-xl font-extrabold text-amber-400 mt-1">{formatTZS(calcTotalOutstanding)}</p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#F58220]" /> Uchanganuzi wa Makundi
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {categoryStats.map(cs => (
                <div key={cs.category} className="bg-slate-50 dark:bg-[#07111F] p-3.5 rounded-2xl border border-slate-200 dark:border-gray-800 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                    <span>{cs.category}</span>
                    <span className="text-[#D8AA45] font-mono">{cs.count} watu</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-gray-400 font-mono text-[11px]">
                    <span>Ahadi: {formatTZS(cs.pledged)}</span>
                    <span className="text-emerald-400">Paid: {formatTZS(cs.paid)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODE 3 & PRINT TARGET: FORMAL A4 SWAHILI MEETING HANDOUT */}
      <div
        id="a4-handout-report"
        className="bg-white text-gray-900 p-8 sm:p-12 rounded-3xl shadow-2xl max-w-[210mm] mx-auto min-h-[297mm] space-y-8 font-sans transition border border-gray-200"
      >
        {/* Document Header */}
        <div className="border-b-2 border-gray-900 pb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-slate-50 dark:bg-[#07111F] rounded-xl text-[#F58220] flex items-center justify-center font-extrabold text-xl shadow print:border print:border-gray-900">
                K
              </div>
              <div>
                <h2 className="text-2xl font-black tracking-tight text-gray-900 uppercase">KADI EXPRESS MCHANGO</h2>
                <p className="text-xs text-gray-600 font-bold uppercase tracking-wider">MFUMO RASMI WA TAARIFA ZA KAMATI NA MICHANGO</p>
              </div>
            </div>
            <div className="text-right">
              <span className="px-3 py-1 bg-gray-100 text-gray-800 font-mono font-bold text-xs rounded border border-gray-300 block mb-1">
                A4 OFFICIAL HANDOUT
              </span>
              <span className="text-xs text-gray-500 font-semibold">{new Date().toLocaleDateString('sw-TZ', { dateStyle: 'medium' })}</span>
            </div>
          </div>

          {/* Title Banner */}
          <div className="bg-gray-100 p-4 rounded-xl border border-gray-300 text-center">
            <h1 className="text-xl font-extrabold text-gray-900 uppercase tracking-wide">{meetingTitle}</h1>
            <p className="text-xs text-gray-700 font-semibold mt-0.5">
              TUKIO: <span className="font-extrabold text-black uppercase">{currentEvent.name}</span> ({currentEvent.eventType})
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs border-t border-b border-gray-200 py-3 font-mono">
            <div>
              <span className="text-gray-500 block text-[10px] uppercase font-sans">Tarehe ya Tukio:</span>
              <span className="font-bold text-gray-900">{currentEvent.date}</span>
            </div>
            <div>
              <span className="text-gray-500 block text-[10px] uppercase font-sans">Mwisho wa Michango:</span>
              <span className="font-bold text-gray-900">{currentEvent.deadline || 'Haijawekwa'}</span>
            </div>
            <div>
              <span className="text-gray-500 block text-[10px] uppercase font-sans">Idadi ya Wachangiaji:</span>
              <span className="font-bold text-gray-900">{contributors.length} Mchangiaji</span>
            </div>
            <div>
              <span className="text-gray-500 block text-[10px] uppercase font-sans">Hali ya Malengo:</span>
              <span className="font-bold text-gray-900">{progressPercent}% Imefikiwa</span>
            </div>
          </div>
        </div>

        {/* SECTION 1: FINANCIAL OVERVIEW */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider border-l-4 border-gray-900 pl-2">
            1. MUHTASARI WA MACANGO NA HALI YA FEDHA (FINANCIAL SUMMARY)
          </h3>

          <div className="grid grid-cols-4 gap-3 text-center">
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-300">
              <span className="text-[10px] font-bold text-gray-500 uppercase block">Lengo Kuu (Target)</span>
              <span className="text-sm font-black text-gray-900 font-mono block mt-1">{formatTZS(totalTarget)}</span>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-300">
              <span className="text-[10px] font-bold text-gray-500 uppercase block">Ahadi Zilizowekwa</span>
              <span className="text-sm font-black text-gray-900 font-mono block mt-1">{formatTZS(calcTotalPledged)}</span>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-300">
              <span className="text-[10px] font-bold text-gray-500 uppercase block">Zilizokusanywa (Paid)</span>
              <span className="text-sm font-black text-emerald-700 font-mono block mt-1">{formatTZS(calcTotalCollected)}</span>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-300">
              <span className="text-[10px] font-bold text-gray-500 uppercase block">Salio Linalodaiwa</span>
              <span className="text-sm font-black text-amber-700 font-mono block mt-1">{formatTZS(calcTotalOutstanding)}</span>
            </div>
          </div>
        </div>

        {/* SECTION 2: CATEGORY BREAKDOWN */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider border-l-4 border-gray-900 pl-2">
            2. UCHANGIAJI KWA MAKUNDI (CONTRIBUTIONS BY CATEGORY)
          </h3>

          <table className="w-full text-left text-xs border border-gray-300 border-collapse font-mono">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300 text-gray-800 uppercase font-bold text-[10px]">
                <th className="py-2 px-3 border-r border-gray-300">Kundi (Category)</th>
                <th className="py-2 px-3 border-r border-gray-300 text-center">Wachangiaji</th>
                <th className="py-2 px-3 border-r border-gray-300 text-right">Ahadi (TSh)</th>
                <th className="py-2 px-3 border-r border-gray-300 text-right">Zilizolipwa (TSh)</th>
                <th className="py-2 px-3 text-right">Salio (TSh)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-900">
              {categoryStats.map((cs) => (
                <tr key={cs.category} className="hover:bg-gray-50">
                  <td className="py-2 px-3 border-r border-gray-300 font-bold font-sans">{cs.category}</td>
                  <td className="py-2 px-3 border-r border-gray-300 text-center font-bold">{cs.count}</td>
                  <td className="py-2 px-3 border-r border-gray-300 text-right">{formatTZS(cs.pledged)}</td>
                  <td className="py-2 px-3 border-r border-gray-300 text-right font-bold text-emerald-800">{formatTZS(cs.paid)}</td>
                  <td className="py-2 px-3 text-right font-bold text-amber-800">{formatTZS(cs.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* SECTION 3: CONTRIBUTOR LEDGER */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider border-l-4 border-gray-900 pl-2">
              3. ORODHA NA HALI ZA WACHANGIAJI (CONTRIBUTOR LEDGER)
            </h3>
            <span className="text-[10px] text-gray-500 font-mono">Jumla: {filteredContributors.length} records</span>
          </div>

          <table className="w-full text-left text-xs border border-gray-300 border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300 text-gray-800 uppercase font-bold text-[10px]">
                <th className="py-2 px-2 border-r border-gray-300 text-center w-8">#</th>
                <th className="py-2 px-3 border-r border-gray-300">Jina la Mchangiaji</th>
                <th className="py-2 px-2 border-r border-gray-300">Simu</th>
                <th className="py-2 px-2 border-r border-gray-300">Kundi</th>
                <th className="py-2 px-3 border-r border-gray-300 text-right font-mono">Ahadi (TSh)</th>
                <th className="py-2 px-3 border-r border-gray-300 text-right font-mono">Imelipwa (TSh)</th>
                <th className="py-2 px-3 border-r border-gray-300 text-right font-mono">Salio (TSh)</th>
                <th className="py-2 px-2 text-center w-20">Hali</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-900">
              {filteredContributors.map((c, index) => {
                const stats = calculateContributorStats(c.id, payments, c.pledgedAmount);
                const isFullyPaid = stats.balance <= 0;
                return (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="py-1.5 px-2 border-r border-gray-300 text-center font-mono text-[10px] font-bold">{index + 1}</td>
                    <td className="py-1.5 px-3 border-r border-gray-300 font-bold">{c.name}</td>
                    <td className="py-1.5 px-2 border-r border-gray-300 font-mono text-[10px] text-gray-600">{c.phone || '-'}</td>
                    <td className="py-1.5 px-2 border-r border-gray-300 text-gray-700 text-[11px]">{c.category}</td>
                    <td className="py-1.5 px-3 border-r border-gray-300 text-right font-mono font-bold">{formatTZS(c.pledgedAmount)}</td>
                    <td className="py-1.5 px-3 border-r border-gray-300 text-right font-mono font-bold text-emerald-800">{formatTZS(stats.totalPaid)}</td>
                    <td className="py-1.5 px-3 border-r border-gray-300 text-right font-mono font-bold text-amber-800">{formatTZS(stats.balance)}</td>
                    <td className="py-1.5 px-2 text-center font-mono text-[10px] font-bold">
                      {isFullyPaid ? (
                        <span className="text-emerald-800 font-bold">KAMILIFU</span>
                      ) : (
                        <span className="text-amber-800 font-bold">INADAIWA</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* SECTION 4: BUDGET ITEMS (IF AVAILABLE) */}
        {budget && budget.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider border-l-4 border-gray-900 pl-2">
              4. MUHTASARI WA BAJETI NA MATUMIZI
            </h3>
            <table className="w-full text-left text-xs border border-gray-300 border-collapse font-mono">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-300 text-gray-800 uppercase font-bold text-[10px]">
                  <th className="py-2 px-3 border-r border-gray-300">Kipengele cha Bajeti</th>
                  <th className="py-2 px-3 border-r border-gray-300 text-right">Makadirio (TSh)</th>
                  <th className="py-2 px-3 border-r border-gray-300 text-right">Zilizolipwa (TSh)</th>
                  <th className="py-2 px-3 text-right">Hali</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-gray-900">
                {budget.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2 px-3 border-r border-gray-300 font-sans font-bold">{b.title}</td>
                    <td className="py-2 px-3 border-r border-gray-300 text-right">{formatTZS(b.estimatedCost)}</td>
                    <td className="py-2 px-3 border-r border-gray-300 text-right text-emerald-800 font-bold">{formatTZS(b.actualCost || 0)}</td>
                    <td className="py-2 px-3 text-right uppercase font-bold text-[10px]">{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* SECTION 5: FORMAL COMMITTEE SIGNATURES */}
        <div className="pt-8 border-t-2 border-gray-900 space-y-4">
          <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wider">
            5. UTHIBITISHO NA SAHIHI ZA VIONGOZI YA KAMATI
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-4 font-mono text-xs">
            {/* Chairperson */}
            <div className="border border-gray-300 p-4 rounded-xl space-y-6">
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase block">MWENYEKITI WA KAMATI</span>
                <span className="font-extrabold text-gray-900 font-sans block mt-1">
                  {chairperson?.name || '___________________________'}
                </span>
                <span className="text-[10px] text-gray-500 block font-sans">{chairperson?.phone || ''}</span>
              </div>
              <div className="border-t border-dashed border-gray-400 pt-2 space-y-1">
                <span className="text-[10px] text-gray-500 block">Sahihi: __________________</span>
                <span className="text-[10px] text-gray-500 block">Tarehe: __________________</span>
              </div>
            </div>

            {/* Treasurer */}
            <div className="border border-gray-300 p-4 rounded-xl space-y-6">
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase block">MWEKA HAZINA</span>
                <span className="font-extrabold text-gray-900 font-sans block mt-1">
                  {treasurer?.name || '___________________________'}
                </span>
                <span className="text-[10px] text-gray-500 block font-sans">{treasurer?.phone || ''}</span>
              </div>
              <div className="border-t border-dashed border-gray-400 pt-2 space-y-1">
                <span className="text-[10px] text-gray-500 block">Sahihi: __________________</span>
                <span className="text-[10px] text-gray-500 block">Tarehe: __________________</span>
              </div>
            </div>

            {/* Secretary */}
            <div className="border border-gray-300 p-4 rounded-xl space-y-6">
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase block">KATIBU WA KAMATI</span>
                <span className="font-extrabold text-gray-900 font-sans block mt-1">
                  {secretary?.name || '___________________________'}
                </span>
                <span className="text-[10px] text-gray-500 block font-sans">{secretary?.phone || ''}</span>
              </div>
              <div className="border-t border-dashed border-gray-400 pt-2 space-y-1">
                <span className="text-[10px] text-gray-500 block">Sahihi: __________________</span>
                <span className="text-[10px] text-gray-500 block">Tarehe: __________________</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center pt-6 border-t border-gray-200 text-[10px] text-gray-500 font-mono">
          <p>Kadi Express Mchango • Swahili Multi-Tenant Event & Committee Financial Platform</p>
          <p>Imeundwa: {new Date().toLocaleString('sw-TZ')}</p>
        </div>
      </div>
    </div>
  );
};
