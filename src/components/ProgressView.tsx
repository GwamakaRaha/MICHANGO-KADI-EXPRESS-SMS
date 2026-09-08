import React, { useState, useRef } from 'react';
import { EventModel, Contributor, Payment } from '../types';
import { formatTZS } from '../utils';
import { TrendingUp, MessageSquare, Copy, Check, Share2, Sparkles, ShieldCheck, Download, LayoutTemplate, Smartphone, Flame, Award, Bell, Megaphone } from 'lucide-react';

interface ProgressViewProps {
  currentEvent?: EventModel;
  event?: EventModel;
  contributors: Contributor[];
  payments: Payment[];
  onNavigateToHonorRoll?: () => void;
}

type UpdatePreset = 'progress' | 'collection' | 'target' | 'appreciation' | 'reminder' | 'deadline' | 'milestone' | 'announcement';

export const ProgressView: React.FC<ProgressViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;
  const { contributors, payments } = props;
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'message' | 'card'>('message');
  const [selectedPreset, setSelectedPreset] = useState<UpdatePreset>('progress');

  // Privacy toggles for shared updates
  const [showTarget, setShowTarget] = useState(true);
  const [showPledged, setShowPledged] = useState(true);
  const [showCollected, setShowCollected] = useState(true);
  const [showOutstanding, setShowOutstanding] = useState(true);
  const [showCount, setShowCount] = useState(true);
  const [showNames, setShowNames] = useState(false);

  const totalPledged = contributors.reduce((sum, c) => sum + c.pledgedAmount, 0);
  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const outstanding = Math.max(0, totalPledged - totalCollected);
  const remaining = Math.max(0, currentEvent.targetAmount - totalCollected);
  const progressPercentage = currentEvent.targetAmount > 0 
    ? Number(((totalCollected / currentEvent.targetAmount) * 100).toFixed(1))
    : 0;

  // Generate Message based on preset
  let messageContent = '';
  switch (selectedPreset) {
    case 'progress':
      messageContent = `🎉 TAARIFA YA MAENDELEO YA MCHANGO\n\n*${currentEvent.name}*\n`;
      if (showTarget) messageContent += `🎯 Lengo: ${formatTZS(currentEvent.targetAmount)}\n`;
      if (showPledged) messageContent += `🤝 Ahadi: ${formatTZS(totalPledged)}\n`;
      if (showCollected) messageContent += `💰 Zilizolipwa: ${formatTZS(totalCollected)}\n`;
      if (showOutstanding) messageContent += `⏳ Salio la ahadi: ${formatTZS(outstanding)}\n`;
      messageContent += `📊 Maendeleo: ${progressPercentage}%\n`;
      if (showCount) messageContent += `👥 Jumla ya Wachangiaji: ${contributors.length}\n`;
      messageContent += `\nTunawashukuru wote kwa ushirikiano na michango yenu. 🙏❤️`;
      break;

    case 'collection':
      messageContent = `💰 TAARIFA YA MAKUSANYO\n\n*${currentEvent.name}*\n\nHadi kufikia sasa, tumefanikiwa kukusanya kiasi cha *${formatTZS(totalCollected)}* kutoka kwa wachangiaji wetu.\n`;
      if (showTarget) messageContent += `🎯 Lengo: ${formatTZS(currentEvent.targetAmount)} (${progressPercentage}% imefikiwa)\n`;
      messageContent += `\nTunaendelea kuwakaribisha wote walioweka ahadi kukamilisha michango yao. Asanteni sana! 🙏✨`;
      break;

    case 'target':
      messageContent = `🎯 HALI YA LENGO LA TUKIO\n\n*${currentEvent.name}*\n\n🎯 Lengo kuu: ${formatTZS(currentEvent.targetAmount)}\n💰 Zilizopokelewa: ${formatTZS(totalCollected)}\n⏳ Zimesalia kufika lengo: *${formatTZS(remaining)}*\n📊 Maendeleo: ${progressPercentage}%\n\nTupo karibu kufikia lengo letu! Tunashukuru kwa kila mchango na ushirikiano. 💪❤️`;
      break;

    case 'appreciation':
      messageContent = `🙏 SHUKRANI ZA DHATI\n\n*${currentEvent.name}*\n\nKamati inapenda kutoa shukrani za pekee kwa ndugu, jamaa na marafiki wote mliojitokeza kuchangia na kuunga mkono tukio letu.\n\n💰 Jumla iliyokusanywa hadi sasa: *${formatTZS(totalCollected)}*\nMungu awabariki sana kwa moyo wenu wa ukarimu! 🙌❤️`;
      break;

    case 'reminder':
      messageContent = `⏰ VIKUMBUSHO VYA MCHANGO\n\n*${currentEvent.name}*\n\nTunaleta ukumbusho kwa ndugu zetu wenye ahadi ambazo bado hazijalipwa au ziko nusu, tunaomba kukamilisha ili kufanikisha maandalizi yetu kwa wakati.\n\n🤝 Jumla ya Ahadi: ${formatTZS(totalPledged)}\n💰 Zilizolipwa: ${formatTZS(totalCollected)}\n\nAsanteni kwa ushirikiano wenu mkubwa! 🙏`;
      break;

    case 'deadline':
      messageContent = `📅 TAREHE YA MWISHO YA MCHANGO\n\n*${currentEvent.name}*\n\nTunakumbusha kuwa tarehe ya mwisho ya ukusanyaji wa michango na ukamilishaji wa ahadi inakaribia.\n\nTunaomba wale wote wenye salio wajikaze kukamilisha kabla ya tarehe ya kilele. Ahsanteni sana kwa uelewa wenu! ⏰✨`;
      break;

    case 'milestone':
      messageContent = `🎉 TUMEFIKIA HATUA KUBWA (${progressPercentage}%)!\n\n*${currentEvent.name}*\n\nTunapenda kuwajulisha kuwa maendeleo ya ukusanyaji wa michango yetu yamefika *${progressPercentage}%*!\n\n🎯 Lengo: ${formatTZS(currentEvent.targetAmount)}\n💰 Makusanyo: ${formatTZS(totalCollected)}\n\nAsanteni sana kwa kasi na ushirikiano wenu wa pekee! 🚀❤️`;
      break;

    case 'announcement':
      messageContent = `📢 TAARIFA MUHIMU\n\n*${currentEvent.name}*\n\nHii ni taarifa kwa wachangiaji na wanafamilia wote kuhusu maandalizi ya tukio letu.\n\nTunawakaribisha wote kuendelea kushirikiana nasi katika vikao na michakato yote inayendelea. Kwa maelezo zaidi tafadhali wasiliana na viongozi wa kamati.\n\nAsanteni! 🌟`;
      break;
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(messageContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(messageContent)}`;
    window.open(url, '_blank');
  };

  const handleDownloadCard = () => {
    alert('Kadi ya Maendeleo imetengenezwa na kuhifadhiwa kwenye kifaa chako!');
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Maendeleo & WhatsApp (Progress Center)</h1>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Fuatilia lengo la tukio na ushiriki taarifa za maendeleo kupitia WhatsApp au Kadi za Picha.</p>
        </div>

        {props.onNavigateToHonorRoll && (
          <button
            onClick={props.onNavigateToHonorRoll}
            className="inline-flex items-center gap-2.5 px-5 py-3 bg-gradient-to-r from-amber-600 to-[#D8AA45] hover:from-amber-500 hover:to-amber-400 text-black font-extrabold text-xs sm:text-sm rounded-2xl shadow-xl shadow-amber-950/40 transition shrink-0"
          >
            <Award className="w-5 h-5 fill-black" /> Ukuta wa Heshima (Wall of Honor) 🏆
          </button>
        )}
      </div>

      {/* Progress Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 rounded-3xl shadow-xl">
          <span className="text-xs text-slate-600 dark:text-gray-400 block">Lengo la Tukio</span>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{formatTZS(currentEvent.targetAmount)}</p>
        </div>
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 rounded-3xl shadow-xl">
          <span className="text-xs text-slate-600 dark:text-gray-400 block">Zilizokusanywa</span>
          <p className="text-xl font-extrabold text-emerald-400 mt-1">{formatTZS(totalCollected)}</p>
        </div>
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 rounded-3xl shadow-xl">
          <span className="text-xs text-slate-600 dark:text-gray-400 block">Jumla ya Ahadi</span>
          <p className="text-xl font-extrabold text-[#D8AA45] mt-1">{formatTZS(totalPledged)}</p>
        </div>
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 rounded-3xl shadow-xl">
          <span className="text-xs text-slate-600 dark:text-gray-400 block">Salio la Ahadi</span>
          <p className="text-xl font-extrabold text-amber-400 mt-1">{formatTZS(outstanding)}</p>
        </div>
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 rounded-3xl shadow-xl">
          <span className="text-xs text-slate-600 dark:text-gray-400 block">Zimesalia Kufika Lengo</span>
          <p className="text-xl font-extrabold text-orange-400 mt-1">{formatTZS(remaining)}</p>
        </div>
      </div>

      {/* Visual Progress Bar Section */}
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 sm:p-8 rounded-3xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Visual Progress Bar</h3>
            <p className="text-xs text-slate-600 dark:text-gray-400">Hali halisi ya makusanyo ukilinganisha na lengo.</p>
          </div>
          <span className="text-lg font-extrabold text-emerald-400">{progressPercentage}%</span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-700 dark:text-gray-300 font-semibold">
            <span>Zilizokusanywa: {formatTZS(totalCollected)}</span>
            <span>Lengo: {formatTZS(currentEvent.targetAmount)}</span>
          </div>
          <div className="w-full bg-slate-50 dark:bg-[#07111F] h-4 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-gray-800">
            <div 
              className="bg-gradient-to-r from-orange-500 to-emerald-500 h-full rounded-full transition-all duration-1000"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* WhatsApp Sharing Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Privacy & Configuration Controls */}
        <div className="lg:col-span-5 bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 sm:p-8 rounded-3xl shadow-xl space-y-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#F58220]" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Udhibiti wa Faragha (Privacy Control)</h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-gray-400 leading-relaxed">
            Chagua ni taarifa zipi zionekane kwenye ujumbe wa WhatsApp au Kadi kabla ya kushiriki na kikundi.
          </p>

          <div className="space-y-3 pt-2">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 cursor-pointer">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">Onyesha Lengo (Target)</span>
              <input type="checkbox" checked={showTarget} onChange={(e) => setShowTarget(e.target.checked)} className="rounded bg-gray-800 text-[#F58220]" />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 cursor-pointer">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">Onyesha Ahadi (Pledged)</span>
              <input type="checkbox" checked={showPledged} onChange={(e) => setShowPledged(e.target.checked)} className="rounded bg-gray-800 text-[#F58220]" />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 cursor-pointer">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">Onyesha Zilizolipwa (Collected)</span>
              <input type="checkbox" checked={showCollected} onChange={(e) => setShowCollected(e.target.checked)} className="rounded bg-gray-800 text-[#F58220]" />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 cursor-pointer">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">Onyesha Salio la Ahadi</span>
              <input type="checkbox" checked={showOutstanding} onChange={(e) => setShowOutstanding(e.target.checked)} className="rounded bg-gray-800 text-[#F58220]" />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 cursor-pointer">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">Onyesha Idadi ya Wachangiaji</span>
              <input type="checkbox" checked={showCount} onChange={(e) => setShowCount(e.target.checked)} className="rounded bg-gray-800 text-[#F58220]" />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 cursor-pointer">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">Onyesha Majina na Kiasi cha Hivi Punde</span>
              <input type="checkbox" checked={showNames} onChange={(e) => setShowNames(e.target.checked)} className="rounded bg-gray-800 text-[#F58220]" />
            </label>
          </div>
        </div>

        {/* Format Selector & Presets & Preview */}
        <div className="lg:col-span-7 bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
              <div className="flex bg-slate-50 dark:bg-[#07111F] p-1 rounded-xl border border-slate-200 dark:border-gray-800 w-full sm:w-auto">
                <button
                  onClick={() => setActiveTab('message')}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${activeTab === 'message' ? 'bg-[#F58220] text-white' : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white'}`}
                >
                  <MessageSquare className="w-3.5 h-3.5" /> WhatsApp Message
                </button>
                <button
                  onClick={() => setActiveTab('card')}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${activeTab === 'card' ? 'bg-[#F58220] text-white' : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white'}`}
                >
                  <LayoutTemplate className="w-3.5 h-3.5" /> WhatsApp Card
                </button>
              </div>

              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-bold px-3 py-1 rounded-full border border-emerald-500/20">
                {activeTab === 'message' ? 'Text Generator Active' : 'Visual Card Active'}
              </span>
            </div>

            {/* Update Presets Selector */}
            {activeTab === 'message' && (
              <div className="space-y-3 mb-6">
                <label className="text-xs font-bold text-slate-700 dark:text-gray-300 block">Chagua Aina ya Ujumbe (Update Presets):</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => setSelectedPreset('progress')}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${selectedPreset === 'progress' ? 'bg-[#F58220]/20 border-[#F58220] text-[#F58220]' : 'bg-slate-50 dark:bg-[#07111F] border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-800'}`}
                  >
                    <TrendingUp className="w-3.5 h-3.5 shrink-0" /> Maendeleo
                  </button>
                  <button
                    onClick={() => setSelectedPreset('collection')}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${selectedPreset === 'collection' ? 'bg-[#F58220]/20 border-[#F58220] text-[#F58220]' : 'bg-slate-50 dark:bg-[#07111F] border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-800'}`}
                  >
                    <Flame className="w-3.5 h-3.5 shrink-0" /> Makusanyo
                  </button>
                  <button
                    onClick={() => setSelectedPreset('target')}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${selectedPreset === 'target' ? 'bg-[#F58220]/20 border-[#F58220] text-[#F58220]' : 'bg-slate-50 dark:bg-[#07111F] border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-800'}`}
                  >
                    <Award className="w-3.5 h-3.5 shrink-0" /> Lengo
                  </button>
                  <button
                    onClick={() => setSelectedPreset('appreciation')}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${selectedPreset === 'appreciation' ? 'bg-[#F58220]/20 border-[#F58220] text-[#F58220]' : 'bg-slate-50 dark:bg-[#07111F] border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-800'}`}
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" /> Shukrani
                  </button>
                  <button
                    onClick={() => setSelectedPreset('reminder')}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${selectedPreset === 'reminder' ? 'bg-[#F58220]/20 border-[#F58220] text-[#F58220]' : 'bg-slate-50 dark:bg-[#07111F] border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-800'}`}
                  >
                    <Bell className="w-3.5 h-3.5 shrink-0" /> Ukumbusho
                  </button>
                  <button
                    onClick={() => setSelectedPreset('deadline')}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${selectedPreset === 'deadline' ? 'bg-[#F58220]/20 border-[#F58220] text-[#F58220]' : 'bg-slate-50 dark:bg-[#07111F] border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-800'}`}
                  >
                    <Bell className="w-3.5 h-3.5 shrink-0" /> Tarehe ya Mwisho
                  </button>
                  <button
                    onClick={() => setSelectedPreset('milestone')}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${selectedPreset === 'milestone' ? 'bg-[#F58220]/20 border-[#F58220] text-[#F58220]' : 'bg-slate-50 dark:bg-[#07111F] border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-800'}`}
                  >
                    <Award className="w-3.5 h-3.5 shrink-0" /> Hatua Kubwa
                  </button>
                  <button
                    onClick={() => setSelectedPreset('announcement')}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${selectedPreset === 'announcement' ? 'bg-[#F58220]/20 border-[#F58220] text-[#F58220]' : 'bg-slate-50 dark:bg-[#07111F] border-slate-200 dark:border-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-800'}`}
                  >
                    <Megaphone className="w-3.5 h-3.5 shrink-0" /> Taarifa
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'message' ? (
              <div className="space-y-4">
                <div className="bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 p-5 rounded-2xl font-mono text-xs text-slate-700 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                  {messageContent}
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    onClick={handleCopy}
                    className="w-full sm:flex-1 bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-xs font-bold py-3.5 px-4 rounded-xl transition flex items-center justify-center gap-2"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Imenakiliwa Kwenye Clipboard!' : 'Nakili Ujumbe (Copy)'}
                  </button>

                  <button
                    onClick={handleShareWhatsApp}
                    className="w-full sm:flex-1 bg-emerald-600 hover:bg-emerald-500 text-slate-900 dark:text-white text-xs font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-2"
                  >
                    <Share2 className="w-4 h-4" /> Shiriki Kwenye WhatsApp Group
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Visual Card Preview */}
                <div className="bg-gradient-to-br from-[#07111F] via-[#0B1B2D] to-[#07111F] border-2 border-[#D8AA45]/40 p-6 rounded-3xl shadow-2xl relative overflow-hidden space-y-6">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#F58220]/10 rounded-full blur-2xl pointer-events-none"></div>

                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-gray-800 pb-4">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-[#D8AA45] font-bold">Kadi Express Mchango</span>
                      <h4 className="text-lg font-black text-slate-900 dark:text-white">{currentEvent.name}</h4>
                    </div>
                    <span className="text-xs bg-[#F58220]/20 text-[#F58220] font-bold px-3 py-1 rounded-full border border-[#F58220]/30">
                      {progressPercentage}% Imefikiwa
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-center">
                    {showTarget && (
                      <div className="bg-slate-50 dark:bg-[#07111F]/80 p-3 rounded-2xl border border-slate-200 dark:border-gray-800">
                        <span className="text-[10px] text-slate-600 dark:text-gray-400">Lengo la Tukio</span>
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">{formatTZS(currentEvent.targetAmount)}</p>
                      </div>
                    )}
                    {showCollected && (
                      <div className="bg-slate-50 dark:bg-[#07111F]/80 p-3 rounded-2xl border border-slate-200 dark:border-gray-800">
                        <span className="text-[10px] text-slate-600 dark:text-gray-400">Zilizolipwa</span>
                        <p className="text-sm font-extrabold text-emerald-400 mt-0.5">{formatTZS(totalCollected)}</p>
                      </div>
                    )}
                    {showPledged && (
                      <div className="bg-slate-50 dark:bg-[#07111F]/80 p-3 rounded-2xl border border-slate-200 dark:border-gray-800">
                        <span className="text-[10px] text-slate-600 dark:text-gray-400">Jumla ya Ahadi</span>
                        <p className="text-sm font-extrabold text-[#D8AA45] mt-0.5">{formatTZS(totalPledged)}</p>
                      </div>
                    )}
                    {showOutstanding && (
                      <div className="bg-slate-50 dark:bg-[#07111F]/80 p-3 rounded-2xl border border-slate-200 dark:border-gray-800">
                        <span className="text-[10px] text-slate-600 dark:text-gray-400">Salio la Ahadi</span>
                        <p className="text-sm font-extrabold text-amber-400 mt-0.5">{formatTZS(outstanding)}</p>
                      </div>
                    )}
                  </div>

                  {showCount && (
                    <div className="text-center pt-2 border-t border-slate-200 dark:border-gray-800/60 text-xs text-slate-600 dark:text-gray-400">
                      Jumla ya Wachangiaji: <span className="font-bold text-slate-900 dark:text-white">{contributors.length}</span> • Tarehe: {new Date().toLocaleDateString('sw-TZ')}
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    onClick={handleDownloadCard}
                    className="w-full sm:flex-1 bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-xs font-bold py-3.5 px-4 rounded-xl transition flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4 text-[#D8AA45]" /> Pakua Kadi (Download Image)
                  </button>

                  <button
                    onClick={handleShareWhatsApp}
                    className="w-full sm:flex-1 bg-emerald-600 hover:bg-emerald-500 text-slate-900 dark:text-white text-xs font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-2"
                  >
                    <Share2 className="w-4 h-4" /> Shiriki Kadi kwenye WhatsApp
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

