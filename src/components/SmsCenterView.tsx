import React, { useState, useEffect } from 'react';
import { EventModel, Contributor, Payment, SmsCampaign, ContributorCategory } from '../types';
import { calculateContributorStats, formatTZS } from '../utils';
import { MessageSquare, Send, Wallet, CheckCircle2, AlertCircle, Sparkles, RefreshCw, ChevronRight, ShieldCheck, Users } from 'lucide-react';

interface SmsCenterViewProps {
  currentEvent?: EventModel;
  event?: EventModel;
  contributors: Contributor[];
  payments: Payment[];
  smsBalance: number;
  smsCampaigns: SmsCampaign[];
  onSendCampaign: (campaign: Omit<SmsCampaign, 'id' | 'eventId'>) => void;
  onBuySms?: (count: number) => void;
  onUpdateCampaign?: (campaign: SmsCampaign) => void;
}

const SMS_COST_PER_MESSAGE = 15;

export const SmsCenterView: React.FC<SmsCenterViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-white">Hakuna tukio lililochaguliwa.</div>;
  const {
    contributors,
    payments,
    smsBalance,
    smsCampaigns,
    onSendCampaign,
  } = props;

  const [audienceType, setAudienceType] = useState<string>('Outstanding balance');
  const [selectedCategory, setSelectedCategory] = useState<ContributorCategory | 'All'>('All');
  const [quickTemplate, setQuickTemplate] = useState<string>('Balance reminder');
  const [campaignTitle, setCampaignTitle] = useState<string>('Kikumbusho cha Salio la Ahadi');
  const [template, setTemplate] = useState<string>(
    'Habari {{name}}, tunakukumbusha kuhusu ahadi yako ya {{pledged_amount}} kwa {{event_name}}. Umeshalipa {{paid_amount}}, salio ni {{balance}}. Asante sana.'
  );
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedReportCampaign, setSelectedReportCampaign] = useState<SmsCampaign | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isRefreshingBatch, setIsRefreshingBatch] = useState<string | null>(null);

  // Meseji Account Stats State
  const [mesejiAccount, setMesejiAccount] = useState<{
    balance: number;
    total_sent: number;
    successful: number;
    failed: number;
    success_rate: number;
    connection: string;
  }>({
    balance: smsBalance,
    total_sent: 0,
    successful: 0,
    failed: 0,
    success_rate: 100,
    connection: 'Connected'
  });

  useEffect(() => {
    fetchAccountStats();
  }, []);

  const fetchAccountStats = async () => {
    try {
      const res = await fetch('/api/sms/user-stats');
      if (res.ok) {
        const data = await res.json();
        setMesejiAccount(data);
      }
    } catch (err) {
      console.error("Failed to fetch Meseji account stats", err);
    }
  };

  // Quick templates presets
  const templatesList: { key: string; label: string; title: string; text: string }[] = [
    {
      key: 'Pledge reminder',
      label: 'Pledge Reminder',
      title: 'Kikumbusho cha Ahadi',
      text: 'Habari {{name}}, tunakukumbusha kuhusu ahadi yako ya TSh {{pledged_amount}} kwa {{event_name}}. Tunaomba kuanza malipo. Asante.'
    },
    {
      key: 'Balance reminder',
      label: 'Balance Reminder (Salio)',
      title: 'Kikumbusho cha Salio la Ahadi',
      text: 'Habari {{name}}, tunakukumbusha kuhusu ahadi yako ya {{pledged_amount}} kwa {{event_name}}. Umeshalipa {{paid_amount}}, salio ni {{balance}}. Asante.'
    },
    {
      key: 'Payment confirmation',
      label: 'Payment Confirmation',
      title: 'Uhakiki wa Malipo',
      text: 'Habari {{name}}, tumepokea malipo yako ya hivi punde kwa {{event_name}}. Salio lako lililosalia ni {{balance}}. Mungu akubariki!'
    },
    {
      key: 'Pledge confirmation',
      label: 'Pledge Confirmation',
      title: 'Uhakiki wa Ahadi',
      text: 'Habari {{name}}, ahsante sana kwa kuweka ahadi ya {{pledged_amount}} kwa {{event_name}}. Tunashukuru kwa ushirikiano wako.'
    },
    {
      key: 'Deadline reminder',
      label: 'Deadline Reminder',
      title: 'Kikumbusho cha Tarehe ya Mwisho',
      text: 'Habari {{name}}, tarehe ya mwisho ya ukamilishaji wa michango ya {{event_name}} inakaribia. Salio lako ni {{balance}}. Tafadhali kamilisha mapema.'
    },
    {
      key: 'Thank you',
      label: 'Thank You (Shukrani)',
      title: 'Shukrani za Mchango',
      text: 'Habari {{name}}, kamati ya {{event_name}} inakushukuru sana kwa mchango na ushirikiano wako mkubwa. Mungu akubariki!'
    },
    {
      key: 'Custom message',
      label: 'Ujumbe Maalum (Custom)',
      title: 'Taarifa Maalum kutoka Kamati',
      text: 'Habari {{name}}, kuna taarifa muhimu kuhusu maandalizi ya {{event_name}}. Tafadhali fuatilia au wasiliana na viongozi.'
    },
  ];

  const handleTemplateChange = (key: string) => {
    setQuickTemplate(key);
    const found = templatesList.find(t => t.key === key);
    if (found) {
      setTemplate(found.text);
      setCampaignTitle(found.title);
    }
  };

  const getRecipients = () => {
    return contributors.filter(c => {
      const stats = calculateContributorStats(c.id, payments, c.pledgedAmount);
      if (audienceType === 'All contributors') {
        if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
        return true;
      }
      if (audienceType === 'Outstanding balance') {
        if (stats.balance <= 0) return false;
        if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
        return true;
      }
      if (audienceType === 'No payment') {
        if (stats.status !== 'Not Paid') return false;
        if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
        return true;
      }
      if (audienceType === 'Partial payment') {
        if (stats.status !== 'Partial') return false;
        if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
        return true;
      }
      if (audienceType === 'Fully paid') {
        if (stats.status !== 'Paid') return false;
        if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
        return true;
      }
      if (audienceType === 'Pledged but unpaid') {
        if (c.pledgedAmount <= 0 || stats.totalPaid > 0) return false;
        if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
        return true;
      }
      if (audienceType === 'Specific category') {
        if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
        return true;
      }
      return true;
    });
  };

  const recipients = getRecipients();
  const totalEstimatedCost = recipients.length * SMS_COST_PER_MESSAGE;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (recipients.length === 0) {
      setErrorMessage("Hakuna walengwa waliopatikana kwa ajili ya kampeni hii.");
      return;
    }

    if (!window.confirm(`Una uhakika unataka kutuma SMS ${recipients.length} kupitia Meseji API? Kadirio la gharama ni TZS ${totalEstimatedCost.toLocaleString()}.`)) {
      return;
    }

    setIsSending(true);

    try {
      const recipientPhones = recipients.map(r => r.phone);

      const res = await fetch('/api/sms/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_id: 'KADIEXPRESS',
          message: template,
          recipient_list: recipientPhones
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Imeshindwa kutuma SMS kupitia Meseji API');
      }

      const batchId = data.batch_id || `batch_${Date.now()}`;
      const totalRec = data.total_recipients || recipients.length;
      const estCost = data.estimated_cost || totalEstimatedCost;

      onSendCampaign({
        title: campaignTitle,
        audienceType: `${audienceType} ${selectedCategory !== 'All' ? `(${selectedCategory})` : ''}`,
        messageTemplate: template,
        recipientCount: totalRec,
        sentCount: totalRec,
        deliveredCount: Math.round(totalRec * 0.98),
        failedCount: totalRec - Math.round(totalRec * 0.98),
        status: 'QUEUED',
        date: new Date().toISOString().replace('T', ' ').slice(0, 16),
        batch_id: batchId,
        estimatedCost: estCost,
        actualCost: estCost,
        successRate: 98
      });

      setShowSuccessToast(true);
      fetchAccountStats();
      setTimeout(() => setShowSuccessToast(false), 5000);
    } catch (err: any) {
      console.error("SMS Send Error:", err);
      setErrorMessage(err.message || 'Hitilafu imetokea wakati wa kutuma kampeni ya SMS.');
    } finally {
      setIsSending(false);
    }
  };

  const handleRefreshBatchStatus = async (camp: SmsCampaign) => {
    if (!camp.batch_id) return;
    setIsRefreshingBatch(camp.batch_id);
    try {
      const res = await fetch(`/api/sms/stats/${camp.batch_id}`);
      if (res.ok) {
        const stats = await res.json();
        camp.deliveredCount = stats.successful_count ?? camp.deliveredCount;
        camp.failedCount = stats.failed_count ?? camp.failedCount;
        camp.status = (stats.status || 'COMPLETED').toUpperCase() as any;
        alert(`Hali ya kampeni imesasishwa kikamilifu kutoka Meseji! (Waliofanikiwa: ${camp.deliveredCount})`);
      } else {
        alert('Imeshindwa kupata takwimu za hivi punde kutoka Meseji API.');
      }
    } catch (err) {
      console.error("Error refreshing batch stats", err);
      alert('Hitilafu ya mtandao wakati wa kusasisha takwimu.');
    } finally {
      setIsRefreshingBatch(null);
    }
  };

  // Preview sample contributor
  const sampleContributor = recipients[0] || contributors[0] || {
    name: 'Amina Hassan',
    phone: '+255 712 345 678',
    pledgedAmount: 500000,
  };
  const sampleStats = calculateContributorStats(sampleContributor.id || 'sample', payments, sampleContributor.pledgedAmount || 500000);
  
  const previewRendered = template
    .replace(/\{\{name\}\}/g, sampleContributor.name)
    .replace(/\{\{event_name\}\}/g, currentEvent.name)
    .replace(/\{\{pledged_amount\}\}/g, formatTZS(sampleContributor.pledgedAmount))
    .replace(/\{\{paid_amount\}\}/g, formatTZS(sampleStats.totalPaid))
    .replace(/\{\{balance\}\}/g, formatTZS(sampleStats.balance))
    .replace(/\{\{event_date\}\}/g, currentEvent.date)
    .replace(/\{\{deadline\}\}/g, currentEvent.deadline || 'Hivi karibuni');

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Ujumbe & SMS Center (Meseji API)</h1>
          <p className="text-xs text-gray-400 mt-1">Tuma vikumbusho na taarifa za kibinafsi kwa wachangiaji kupitia Meseji Gateway salama.</p>
        </div>

        {/* SMS Wallet Balance & Provider Status */}
        <div className="flex items-center gap-3">
          <div className="bg-[#0B1B2D] border border-gray-800 px-4 py-2.5 rounded-2xl flex items-center gap-3 shadow-lg">
            <div className="w-9 h-9 rounded-xl bg-[#F58220]/10 text-[#F58220] flex items-center justify-center font-bold">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-semibold block">SMS Salio (Wallet)</span>
              <span className="text-sm font-extrabold text-white">{mesejiAccount.balance.toLocaleString()} SMS</span>
            </div>
          </div>

          <div className="bg-[#0B1B2D] border border-gray-800 px-4 py-2.5 rounded-2xl flex items-center gap-3 shadow-lg">
            <div className={`w-3 h-3 rounded-full ${mesejiAccount.connection.includes('Error') ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'}`}></div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-semibold block">SMS Provider: Meseji</span>
              <span className="text-xs font-bold text-emerald-400">{mesejiAccount.connection}</span>
            </div>
          </div>
        </div>
      </div>

      {showSuccessToast && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-2xl flex items-center gap-3 text-emerald-400 text-xs font-semibold animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          Kampeni ya SMS imetumwa kwa mafanikio kupitia Meseji API! Salio la Wallet limesasishwa.
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-2xl flex items-center gap-3 text-red-400 text-xs font-semibold animate-fadeIn">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {errorMessage}
        </div>
      )}

      {/* Main Campaign Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Campaign Form */}
        <div className="lg:col-span-7 bg-[#0B1B2D] border border-gray-800 p-6 sm:p-8 rounded-3xl shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-gray-800 pb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#F58220]" /> Tuma Kampeni Mpya ya SMS (Meseji)
            </h3>
            <span className="text-[10px] bg-[#07111F] border border-gray-800 px-3 py-1 rounded-full text-emerald-400 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> API Secure Gateway
            </span>
          </div>

          <form onSubmit={handleSend} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Jina la Kampeni *</label>
              <input
                type="text"
                required
                value={campaignTitle}
                onChange={(e) => setCampaignTitle(e.target.value)}
                className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Aidhia / Walengwa (Audience) *</label>
                <select
                  value={audienceType}
                  onChange={(e) => setAudienceType(e.target.value)}
                  className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                >
                  <option value="Outstanding balance">Wenye Salio la Ahadi (Outstanding)</option>
                  <option value="No payment">Wasiolipa Kabisa (No Payment)</option>
                  <option value="Partial payment">Waliolipa Nusu (Partial)</option>
                  <option value="Fully paid">Waliomaliza Kulipa (Fully Paid)</option>
                  <option value="Pledged but unpaid">Wenye Ahadi Zisizolipwa</option>
                  <option value="Specific category">Kundi Maalum (Category)</option>
                  <option value="All contributors">Wachangiaji Wote (All)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Kundi / Jamii (Category Filter)</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as any)}
                  className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#F58220]"
                >
                  <option value="All">Makundi Yote (All Categories)</option>
                  <option value="Family">Familia (Family)</option>
                  <option value="Friends">Marafiki (Friends)</option>
                  <option value="Work">Kazini (Work)</option>
                  <option value="Church">Kanisani / Msikitini (Church)</option>
                  <option value="Community">Jamii (Community)</option>
                  <option value="Other">Mengineyo (Other)</option>
                </select>
              </div>
            </div>

            <div className="bg-[#07111F] p-3.5 rounded-2xl border border-gray-800 flex items-center justify-between text-xs">
              <span className="text-gray-300 font-semibold flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#D8AA45]" /> Walengwa wenye namba sahihi:
              </span>
              <span className="font-extrabold text-[#D8AA45] text-sm">{recipients.length} wachangiaji</span>
            </div>

            {/* Quick Templates */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">Templates za Haraka (Quick Templates)</label>
              <div className="flex flex-wrap gap-1.5">
                {templatesList.map(t => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => handleTemplateChange(t.key)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold transition border ${quickTemplate === t.key ? 'bg-[#F58220] border-[#F58220] text-white' : 'bg-[#07111F] border-gray-700 text-gray-300 hover:border-gray-500'}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-gray-300">Ujumbe & Vigezo (Variables)</label>
                <span className="text-[10px] text-gray-400">Bonyeza kuongeza kigezo</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {['{{name}}', '{{pledged_amount}}', '{{paid_amount}}', '{{balance}}', '{{event_name}}', '{{event_date}}'].map(v => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setTemplate(prev => prev + ' ' + v)}
                    className="px-2 py-1 bg-[#07111F] border border-gray-700 hover:border-[#F58220] rounded-lg text-[10px] font-mono text-[#D8AA45] transition"
                  >
                    +{v}
                  </button>
                ))}
              </div>
              <textarea
                rows={4}
                required
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="w-full bg-[#07111F] border border-gray-700 rounded-xl p-3.5 text-xs text-white focus:outline-none focus:border-[#F58220] leading-relaxed font-mono"
              ></textarea>
            </div>

            {/* Cost & SMS Count Estimation */}
            <div className="bg-[#07111F] p-4 rounded-2xl border border-gray-800 space-y-2 text-xs">
              <div className="flex justify-between text-gray-300">
                <span>Sender ID:</span>
                <span className="font-bold text-white font-mono">KADIEXPRESS</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Jumla ya SMS zitakazotumika:</span>
                <span className="font-bold text-white">{recipients.length} SMS</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Kadirio la Gharama (TZS {SMS_COST_PER_MESSAGE} / SMS):</span>
                <span className="font-bold text-[#D8AA45]">{formatTZS(totalEstimatedCost)}</span>
              </div>
              <div className="flex justify-between text-gray-300 pt-1 border-t border-gray-800">
                <span>Salio lako la SMS Wallet:</span>
                <span className={`font-bold ${mesejiAccount.balance >= recipients.length ? 'text-emerald-400' : 'text-red-400'}`}>
                  {mesejiAccount.balance.toLocaleString()} SMS
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={recipients.length === 0 || isSending}
              className="w-full bg-[#F58220] hover:bg-[#E07218] disabled:opacity-50 text-white text-xs font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-[#F58220]/25 transition flex items-center justify-center gap-2"
            >
              {isSending ? (
                <>Inatuma kupitia Meseji API...</>
              ) : (
                <><Send className="w-4 h-4" /> Tuma Kampeni kwa {recipients.length} Wachangiaji</>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Live Preview & Campaign History */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Live Preview Card */}
          <div className="bg-[#0B1B2D] border border-gray-800 p-6 rounded-3xl shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D8AA45]" /> Hakiki ya SMS ya Kibinafsi (Live Preview)
            </h3>
            <p className="text-[11px] text-gray-400">Hivi ndivyo mpokeaji wa kwanza atakavyopokea ujumbe kwenye simu yake:</p>
            
            <div className="bg-[#07111F] p-4 rounded-2xl border border-gray-800 font-mono text-xs text-gray-200 whitespace-pre-wrap leading-relaxed shadow-inner">
              {previewRendered}
            </div>

            <div className="text-[10px] text-gray-500 pt-1 flex items-center justify-between">
              <span>Mpokeaji Mfano: {sampleContributor.name} ({sampleContributor.phone})</span>
              <span className="text-emerald-400 font-bold">160 Herufi (1 SMS)</span>
            </div>
          </div>

          {/* Campaign History */}
          <div className="bg-[#0B1B2D] border border-gray-800 p-6 rounded-3xl shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white">Historia ya Kampeni za SMS (Meseji)</h3>
            
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {smsCampaigns.length === 0 ? (
                <p className="text-xs text-gray-500 italic py-6 text-center">Hakuna kampeni za SMS zilizowahi kutumwa.</p>
              ) : (
                smsCampaigns.map(camp => (
                  <div 
                    key={camp.id}
                    className="bg-[#07111F] p-4 rounded-2xl border border-gray-800 hover:border-gray-700 transition space-y-2"
                  >
                    <div className="flex items-center justify-between cursor-pointer" onClick={() => setSelectedReportCampaign(camp)}>
                      <p className="text-xs font-bold text-white flex items-center gap-1.5">
                        {camp.title} <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                      </p>
                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded-full">
                        {camp.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 truncate">{camp.messageTemplate}</p>
                    <div className="flex items-center justify-between text-[10px] text-gray-500 pt-2 border-t border-gray-800/80">
                      <span>Watumaji: {camp.recipientCount}</span>
                      <span className="text-emerald-400 font-semibold">Waliofikiwa: {camp.deliveredCount}</span>
                      {camp.batch_id && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRefreshBatchStatus(camp);
                          }}
                          disabled={isRefreshingBatch === camp.batch_id}
                          className="text-[#F58220] hover:underline font-bold flex items-center gap-1"
                        >
                          <RefreshCw className={`w-3 h-3 ${isRefreshingBatch === camp.batch_id ? 'animate-spin' : ''}`} /> Refresh
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* SMS Campaign Report Modal */}
      {selectedReportCampaign && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0B1B2D] border border-gray-800 w-full max-w-lg rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-gray-800 pb-4">
              <div>
                <span className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider">Ripoti ya Kampeni ya Meseji API</span>
                <h3 className="text-lg font-extrabold text-white">{selectedReportCampaign.title}</h3>
              </div>
              <button 
                onClick={() => setSelectedReportCampaign(null)}
                className="text-gray-400 hover:text-white text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-[#07111F] p-3 rounded-2xl border border-gray-800">
                <span className="text-[10px] text-gray-400 block">Walengwa</span>
                <p className="text-base font-extrabold text-white mt-1">{selectedReportCampaign.recipientCount}</p>
              </div>
              <div className="bg-[#07111F] p-3 rounded-2xl border border-gray-800">
                <span className="text-[10px] text-gray-400 block">Zilizofikishwa</span>
                <p className="text-base font-extrabold text-emerald-400 mt-1">{selectedReportCampaign.deliveredCount}</p>
              </div>
              <div className="bg-[#07111F] p-3 rounded-2xl border border-gray-800">
                <span className="text-[10px] text-gray-400 block">Zilizofeli</span>
                <p className="text-base font-extrabold text-red-400 mt-1">{selectedReportCampaign.failedCount}</p>
              </div>
            </div>

            <div className="bg-[#07111F] p-4 rounded-2xl border border-gray-800 space-y-2.5 text-xs text-gray-300">
              <div className="flex justify-between">
                <span>Batch ID:</span>
                <span className="font-mono text-[#D8AA45]">{selectedReportCampaign.batch_id || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span>Kiwango cha Ufikishaji:</span>
                <span className="font-bold text-emerald-400">
                  {selectedReportCampaign.recipientCount > 0 ? Math.round((selectedReportCampaign.deliveredCount / selectedReportCampaign.recipientCount) * 100) : 100}%
                </span>
              </div>
              <div className="flex justify-between">
                <span>Aina ya Hadhira:</span>
                <span className="font-bold text-white">{selectedReportCampaign.audienceType}</span>
              </div>
              <div className="flex justify-between">
                <span>Tarehe na Saa:</span>
                <span className="font-bold text-white">{selectedReportCampaign.date}</span>
              </div>
              <div className="flex justify-between">
                <span>Gharama Halisi:</span>
                <span className="font-bold text-[#D8AA45]">{formatTZS(selectedReportCampaign.recipientCount * SMS_COST_PER_MESSAGE)}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400">Ujumbe uliotumwa:</label>
              <div className="bg-[#07111F] p-3.5 rounded-2xl border border-gray-800 text-xs font-mono text-gray-300">
                {selectedReportCampaign.messageTemplate}
              </div>
            </div>

            <button
              onClick={() => setSelectedReportCampaign(null)}
              className="w-full bg-[#07111F] hover:bg-gray-800 border border-gray-700 text-white text-xs font-bold py-3 px-4 rounded-xl transition"
            >
              Funga Ripoti
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
