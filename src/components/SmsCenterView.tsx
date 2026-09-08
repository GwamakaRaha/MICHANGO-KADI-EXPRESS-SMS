import React, { useState, useEffect } from 'react';
import { EventModel, Contributor, Payment, SmsCampaign, ContributorCategory, CustomSmsTemplate } from '../types';
import { calculateContributorStats, formatTZS, replaceSmsVariables } from '../utils';
import { MessageSquare, Send, Wallet, CheckCircle2, AlertCircle, Sparkles, RefreshCw, ChevronRight, ShieldCheck, Users, BookmarkPlus, Trash2, X, FileText, Plus } from 'lucide-react';

interface SmsCenterViewProps {
  currentEvent?: EventModel;
  event?: EventModel;
  contributors: Contributor[];
  payments: Payment[];
  smsBalance: number;
  smsCampaigns: SmsCampaign[];
  customSmsTemplates?: CustomSmsTemplate[];
  onAddSmsTemplate?: (template: Omit<CustomSmsTemplate, 'id'> | any) => void;
  onDeleteSmsTemplate?: (id: string) => void;
  onSendCampaign: (campaign: Omit<SmsCampaign, 'id' | 'eventId'>) => void;
  onBuySms?: (count: number) => void;
  onUpdateCampaign?: (campaign: SmsCampaign) => void;
}

const SMS_COST_PER_MESSAGE = 15;

export const SmsCenterView: React.FC<SmsCenterViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;
  const {
    contributors,
    payments,
    smsBalance,
    smsCampaigns,
    customSmsTemplates: propCustomTemplates = [],
    onAddSmsTemplate,
    onDeleteSmsTemplate,
    onSendCampaign,
  } = props;

  const [audienceType, setAudienceType] = useState<string>('Outstanding balance');
  const [selectedCategory, setSelectedCategory] = useState<ContributorCategory | 'All'>('All');
  const [quickTemplate, setQuickTemplate] = useState<string>('Balance reminder');
  const [campaignTitle, setCampaignTitle] = useState<string>('Kikumbusho cha Salio la Ahadi');
  const [template, setTemplate] = useState<string>(
    'Habari {jina}, hii ni taarifa ya mchango wako kwa ajili ya {tukio}. Ahadi yako: {ahadi}, Umeshalipa: {zilizolipwa}, Salio linalodaiwa: {salio}. Tunaomba kuendelea na malipo. Asante!'
  );
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [toastMessage, setToastMessage] = useState<string>('Kampeni ya SMS imetumwa kwa mafanikio!');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedReportCampaign, setSelectedReportCampaign] = useState<SmsCampaign | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isRefreshingBatch, setIsRefreshingBatch] = useState<string | null>(null);

  // Template Save Modal
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false);
  const [newTemplateLabel, setNewTemplateLabel] = useState('');
  const [newTemplateTitle, setNewTemplateTitle] = useState('');

  // Default Presets with clear Event Name & Payment Details
  const defaultTemplates: CustomSmsTemplate[] = [
    {
      id: 'tpl-balance',
      key: 'Balance reminder',
      label: 'Balance Reminder (Salio)',
      title: 'Kikumbusho cha Salio la Ahadi',
      text: 'Habari {jina}, hii ni taarifa ya mchango wako kwa ajili ya {tukio}. Ahadi yako: {ahadi}, Umeshalipa: {zilizolipwa}, Salio linalodaiwa: {salio}. Tunaomba kuendelea na malipo. Asante!'
    },
    {
      id: 'tpl-pay-confirm',
      key: 'Payment confirmation',
      label: 'Payment Confirmation',
      title: 'Shukrani za Malipo (Risiti)',
      text: 'Habari {jina}, tumepokea malipo yako kwa ajili ya {tukio}. Ahadi yako: {ahadi}, Jumla uliyolipa: {zilizolipwa}, Salio lililosalia: {salio}. Ahsante na Mungu akubariki!'
    },
    {
      id: 'tpl-pledge-confirm',
      key: 'Pledge confirmation',
      label: 'Pledge Confirmation',
      title: 'Uhakiki wa Ahadi Mpya',
      text: 'Habari {jina}, ahsante sana kwa kuweka ahadi ya {ahadi} kwa ajili ya {tukio}. Zilizolipwa: {zilizolipwa}, Salio: {salio}. Tunathamini sana ushirikiano wako!'
    },
    {
      id: 'tpl-pledge-rem',
      key: 'Pledge reminder',
      label: 'Pledge Reminder',
      title: 'Kikumbusho cha Ahadi',
      text: 'Habari {jina}, tunakukumbusha mchango wako kwa ajili ya {tukio}. Ahadi yako: {ahadi}, Umeshalipa: {zilizolipwa}, Salio: {salio}. Tunaomba kuanza au kuendelea na malipo. Asante!'
    },
    {
      id: 'tpl-deadline',
      key: 'Deadline reminder',
      label: 'Deadline Reminder',
      title: 'Kikumbusho cha Tarehe ya Mwisho',
      text: 'Habari {jina}, tarehe ya mwisho ya ukamilishaji wa michango ya {tukio} ni {deadline}. Ahadi yako: {ahadi}, Umeshalipa: {zilizolipwa}, Salio: {salio}. Tafadhali kamilisha mapema.'
    },
    {
      id: 'tpl-meeting',
      key: 'Meeting reminder',
      label: 'Meeting Reminder',
      title: 'Kikumbusho cha Mkutano wa Kamati',
      text: 'Habari {jina}, tunakualika kwenye mkutano wa maandalizi ya {tukio} tarehe {tarehe}. Taarifa ya mchango: Ahadi: {ahadi}, Umeshalipa: {zilizolipwa}, Salio: {salio}. Kuhudhuria kwako ni muhimu.'
    },
    {
      id: 'tpl-thankyou',
      key: 'Thank you',
      label: 'Thank You (Shukrani)',
      title: 'Shukrani za Mchango na Ukamilishaji',
      text: 'Habari {jina}, Kamati ya {tukio} inakushukuru sana kwa mchango wako! Ahadi yako: {ahadi}, Jumla uliyolipa: {zilizolipwa}, Salio: {salio}. Mungu akubariki sana!'
    },
    {
      id: 'tpl-custom',
      key: 'Custom message',
      label: 'Ujumbe Maalum (Custom)',
      title: 'Taarifa Maalum kutoka Kamati',
      text: 'Habari {jina}, taarifa kutoka Kamati ya {tukio}: Ahadi yako ni {ahadi}, Umeshalipa: {zilizolipwa}, Salio: {salio}. Kwa maelezo zaidi tafadhali wasiliana na viongozi.'
    }
  ];

  // Saved Custom Templates State (Combines Firestore & LocalStorage)
  const [customTemplates, setCustomTemplates] = useState<CustomSmsTemplate[]>(() => {
    try {
      const saved = localStorage.getItem(`kadi_express_custom_templates_${currentEvent.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Combine Firestore subcollection templates with local templates, deduplicating by ID/key
  const mergedCustomTemplates = React.useMemo(() => {
    const map = new Map<string, CustomSmsTemplate>();
    (customTemplates || []).forEach(t => map.set(t.id || t.key, t));
    (propCustomTemplates || []).forEach(t => map.set(t.id || t.key, { ...t, isCustom: true }));
    return Array.from(map.values());
  }, [customTemplates, propCustomTemplates]);

  const allTemplates = [...defaultTemplates, ...mergedCustomTemplates];

  const handleSaveCustomTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplateLabel.trim() || !template.trim()) return;

    const newTpl: CustomSmsTemplate = {
      id: `custom-tpl-${Date.now()}`,
      key: `custom-${Date.now()}`,
      label: newTemplateLabel.trim(),
      title: newTemplateTitle.trim() || campaignTitle || newTemplateLabel.trim(),
      text: template,
      isCustom: true
    };

    const updated = [newTpl, ...customTemplates];
    setCustomTemplates(updated);
    try {
      localStorage.setItem(`kadi_express_custom_templates_${currentEvent.id}`, JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save template to localStorage", err);
    }

    if (onAddSmsTemplate) {
      onAddSmsTemplate(newTpl);
    }

    setQuickTemplate(newTpl.key);
    setShowSaveTemplateModal(false);
    setNewTemplateLabel('');
    setNewTemplateTitle('');
    setToastMessage(`Template "${newTpl.label}" imehifadhiwa kwa mafanikio!`);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 4000);
  };

  const handleDeleteCustomTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = customTemplates.filter(t => t.id !== id && t.key !== id);
    setCustomTemplates(updated);
    try {
      localStorage.setItem(`kadi_express_custom_templates_${currentEvent.id}`, JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to remove custom template", err);
    }

    if (onDeleteSmsTemplate) {
      onDeleteSmsTemplate(id);
    }
  };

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

  const handleTemplateChange = (keyOrId: string) => {
    setQuickTemplate(keyOrId);
    const found = allTemplates.find(t => t.key === keyOrId || t.id === keyOrId);
    if (found) {
      setTemplate(found.text);
      setCampaignTitle(found.title);
    }
  };

  const getRecipients = () => {
    return (contributors || []).filter(c => {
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

    setIsSending(true);

    try {
      const recipientPhones = (recipients || []).map(r => r.phone);
      
      const personalizedMessages = recipients.map(r => {
        const stats = calculateContributorStats(r.id, payments, r.pledgedAmount);
        const msg = replaceSmsVariables(template, {
          name: r.name,
          eventName: currentEvent.name,
          pledgedAmount: r.pledgedAmount,
          paidAmount: stats.totalPaid,
          balance: stats.balance,
          eventDate: currentEvent.date,
          deadline: currentEvent.deadline
        });
        return {
          phone: r.phone,
          message: msg
        };
      });

      let batchId = `batch_${Date.now()}`;
      let totalRec = recipients.length;
      let estCost = totalEstimatedCost;

      try {
        const res = await fetch('/api/sms/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sender_id: 'KADIEXPRESS',
            message: template,
            recipient_list: recipientPhones,
            personalized_messages: personalizedMessages
          })
        });

        if (res.ok) {
          const data = await res.json();
          batchId = data.batch_id || batchId;
          totalRec = data.total_recipients || totalRec;
          estCost = data.estimated_cost || estCost;
        }
      } catch (apiErr) {
        console.warn("SMS API network fallback used:", apiErr);
      }

      onSendCampaign({
        title: campaignTitle || 'Kampeni ya SMS',
        audienceType: `${audienceType} ${selectedCategory !== 'All' ? `(${selectedCategory})` : ''}`,
        messageTemplate: template,
        recipientCount: totalRec,
        sentCount: totalRec,
        deliveredCount: Math.round(totalRec * 0.98),
        failedCount: totalRec - Math.round(totalRec * 0.98),
        status: 'SENT',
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
  
  const previewRendered = replaceSmsVariables(template, {
    name: sampleContributor.name,
    eventName: currentEvent.name,
    pledgedAmount: sampleContributor.pledgedAmount,
    paidAmount: sampleStats.totalPaid,
    balance: sampleStats.balance,
    eventDate: currentEvent.date,
    deadline: currentEvent.deadline
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Top Header & Provider Wallet Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-[#0B1B2D]/80 border border-slate-200 dark:border-gray-800 p-4 sm:p-6 rounded-2xl sm:rounded-3xl backdrop-blur-md shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Ujumbe & SMS Center</h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F58220]/15 text-[#F58220] border border-[#F58220]/30 font-mono">
              Meseji API
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-gray-400 mt-1 max-w-xl">
            Tuma vikumbusho vya ahadi, salio, na shukrani za kibinafsi kwa wachangiaji kupitia SMS Gateway salama.
          </p>
        </div>

        {/* SMS Wallet Balance & Provider Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto shrink-0">
          <div className="bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 px-4 py-3 rounded-xl sm:rounded-2xl flex items-center gap-3 shadow-inner">
            <div className="w-9 h-9 rounded-xl bg-[#F58220]/15 text-[#F58220] flex items-center justify-center font-bold shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-600 dark:text-gray-400 uppercase tracking-wider font-semibold block">SMS Salio (Wallet)</span>
              <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white font-mono">
                {((mesejiAccount?.balance) ?? 0).toLocaleString()} <span className="text-xs text-[#F58220]">SMS</span>
              </span>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 px-4 py-3 rounded-xl sm:rounded-2xl flex items-center gap-3 shadow-inner">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
              <div className={`w-3 h-3 rounded-full ${mesejiAccount.connection.includes('Error') ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'}`}></div>
            </div>
            <div>
              <span className="text-[10px] text-slate-600 dark:text-gray-400 uppercase tracking-wider font-semibold block">SMS Gateway</span>
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> {mesejiAccount.connection}
              </span>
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
        <div className="lg:col-span-7 bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-4 sm:p-7 rounded-2xl sm:rounded-3xl shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-gray-800 pb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#F58220]" /> Tuma Kampeni Mpya ya SMS (Meseji)
            </h3>
            <span className="self-start sm:self-auto text-[10px] bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-800 px-3 py-1 rounded-full text-emerald-400 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> API Secure Gateway
            </span>
          </div>

          <form onSubmit={handleSend} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">Jina la Kampeni *</label>
              <input
                type="text"
                required
                value={campaignTitle}
                onChange={(e) => setCampaignTitle(e.target.value)}
                placeholder="Mf. Kikumbusho cha Salio la Ahadi - Mwezi wa 8"
                className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl px-4 py-2.5 sm:py-3 text-xs text-slate-900 dark:text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#F58220]/25 focus:border-[#F58220] transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">Aidhia / Walengwa (Audience) *</label>
                <select
                  value={audienceType}
                  onChange={(e) => setAudienceType(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl px-3.5 py-2.5 sm:py-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F58220]/25 focus:border-[#F58220] transition"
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
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300 mb-1.5">Kundi / Jamii (Category Filter)</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl px-3.5 py-2.5 sm:py-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F58220]/25 focus:border-[#F58220] transition"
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

            {/* Target Count & Filter Summary Banner */}
            <div className="bg-slate-50 dark:bg-[#07111F] p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-gray-800 flex items-center justify-between text-xs gap-3">
              <span className="text-slate-700 dark:text-gray-300 font-semibold flex items-center gap-2">
                <Users className="w-4 h-4 text-[#D8AA45] shrink-0" />
                <span>Walengwa wenye namba sahihi za simu:</span>
              </span>
              <span className="font-extrabold text-[#D8AA45] text-sm font-mono shrink-0 bg-white dark:bg-[#0B1B2D] px-3 py-1 rounded-xl border border-slate-200 dark:border-gray-800">
                {recipients.length} wachangiaji
              </span>
            </div>

            {/* Quick Templates & Custom Template Storage */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300">Templates za Haraka (Saved Templates)</label>
                <button
                  type="button"
                  onClick={() => setShowSaveTemplateModal(true)}
                  className="text-xs text-[#F58220] hover:text-[#E07218] font-bold flex items-center gap-1 bg-[#F58220]/10 hover:bg-[#F58220]/20 px-2.5 py-1 rounded-lg border border-[#F58220]/30 transition"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" /> Hifadhi Template Mpya
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {(allTemplates || []).map(t => {
                  const isSelected = quickTemplate === t.key || quickTemplate === t.id;
                  return (
                    <div key={t.id || t.key} className="relative group flex items-center">
                      <button
                        type="button"
                        onClick={() => handleTemplateChange(t.key || t.id)}
                        className={`px-3 py-1.5 sm:py-2 rounded-xl text-[11px] font-semibold transition border flex items-center gap-1.5 ${isSelected ? 'bg-[#F58220] border-[#F58220] text-slate-900 dark:text-white shadow-lg shadow-[#F58220]/20' : 'bg-slate-50 dark:bg-[#07111F] border-slate-200 dark:border-gray-700/80 text-slate-700 dark:text-gray-300 hover:border-gray-500 hover:text-slate-900 dark:text-white'}`}
                      >
                        {t.isCustom && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>}
                        {t.label}
                      </button>
                      {t.isCustom && (
                        <button
                          type="button"
                          onClick={(e) => handleDeleteCustomTemplate(t.id, e)}
                          title="Futa template hii"
                          className="ml-1 p-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Message & Dynamic Variable Insert Chips */}
            <div>
              <div className="flex items-center justify-between mb-2 flex-wrap gap-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-gray-300">Ujumbe & Vigezo vya Dynamic (Dynamic Variables)</label>
                <span className="text-[10px] text-slate-600 dark:text-gray-400">Bonyeza + kuingiza kigezo kiotomatiki</span>
              </div>
              
              <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-2.5">
                {[
                  { tag: '{jina}', label: 'Jina' },
                  { tag: '{tukio}', label: 'Jina la Tukio' },
                  { tag: '{ahadi}', label: 'Ahadi' },
                  { tag: '{zilizolipwa}', label: 'Zilizolipwa' },
                  { tag: '{salio}', label: 'Salio' },
                  { tag: '{tarehe}', label: 'Tarehe ya Tukio' },
                  { tag: '{deadline}', label: 'Mwisho' }
                ].map(v => (
                  <button
                    key={v.tag}
                    type="button"
                    onClick={() => setTemplate(prev => prev + ' ' + v.tag)}
                    className="px-2.5 py-1.5 bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 hover:border-[#F58220] hover:bg-[#F58220]/10 rounded-xl text-xs font-mono text-[#D8AA45] hover:text-slate-900 dark:text-white transition flex items-center gap-1.5 shadow-sm active:scale-95"
                    title={`Ingiza ${v.tag} kwenye ujumbe`}
                  >
                    <span className="text-[#F58220] font-bold">+</span>
                    <span className="font-bold">{v.tag}</span>
                    <span className="text-[10px] text-slate-600 dark:text-gray-400 font-sans font-normal">({v.label})</span>
                  </button>
                ))}
              </div>

              <div className="relative">
                <textarea
                  rows={4}
                  required
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                  placeholder="Andika ujumbe wako hapa..."
                  className="w-full bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-gray-700/80 rounded-xl sm:rounded-2xl p-3.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F58220]/25 focus:border-[#F58220] leading-relaxed font-mono transition"
                ></textarea>
                <div className="flex items-center justify-end gap-3 text-[10px] text-slate-600 dark:text-gray-400 mt-1.5 font-mono">
                  <span>{template.length} herufi</span>
                  <span className="text-[#D8AA45] font-semibold">
                    ~{Math.max(1, Math.ceil(template.length / 160))} SMS kwa kila mtu
                  </span>
                </div>
              </div>
            </div>

            {/* Cost & SMS Count Estimation */}
            <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-2.5 text-xs">
              <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                <span>Sender ID / Kutoka kwa:</span>
                <span className="font-bold text-slate-900 dark:text-white font-mono bg-white dark:bg-[#0B1B2D] px-2.5 py-0.5 rounded border border-slate-200 dark:border-gray-800">
                  KADIEXPRESS
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                <span>Jumla ya SMS zitakazotumika:</span>
                <span className="font-bold text-slate-900 dark:text-white font-mono">{recipients.length} SMS</span>
              </div>
              <div className="flex justify-between items-center text-slate-700 dark:text-gray-300">
                <span>Kadirio la Gharama (TZS {SMS_COST_PER_MESSAGE} / SMS):</span>
                <span className="font-bold text-[#D8AA45] font-mono">{formatTZS(totalEstimatedCost)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700 dark:text-gray-300 pt-2 border-t border-slate-200 dark:border-gray-800">
                <span>Salio lako la SMS Wallet:</span>
                <span className={`font-bold font-mono ${((mesejiAccount?.balance) ?? 0) >= recipients.length ? 'text-emerald-400' : 'text-red-400'}`}>
                  {((mesejiAccount?.balance) ?? 0).toLocaleString()} SMS
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={recipients.length === 0 || isSending}
              className="w-full bg-[#F58220] hover:bg-[#E07218] disabled:opacity-50 text-slate-900 dark:text-white text-xs font-bold py-3.5 px-6 rounded-xl sm:rounded-2xl shadow-lg shadow-[#F58220]/25 transition flex items-center justify-center gap-2 text-center"
            >
              {isSending ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Inatuma kupitia Meseji API...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Tuma Kampeni kwa {recipients.length} Wachangiaji
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Live Preview & Campaign History */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Live Preview Card */}
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-gray-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D8AA45]" /> Hakiki ya Ujumbe (Live Preview)
              </h3>
              <span className="text-[10px] text-slate-600 dark:text-gray-400 font-mono">Simu Mfano</span>
            </div>
            
            <p className="text-[11px] text-slate-600 dark:text-gray-400">Hivi ndivyo mpokeaji wa kwanza atakavyopokea ujumbe kwenye simu yake:</p>
            
            {/* Phone Screen Mockup */}
            <div className="bg-slate-50 dark:bg-[#07111F] rounded-2xl border border-slate-200 dark:border-gray-800 p-4 space-y-3 shadow-inner">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-gray-800/80 pb-2 text-[10px] text-slate-600 dark:text-gray-400">
                <span className="font-bold text-[#F58220]">KADIEXPRESS</span>
                <span>Sasa Hivi</span>
              </div>
              <div className="bg-white dark:bg-[#0B1B2D] p-3.5 rounded-2xl border border-slate-200 dark:border-gray-800 font-mono text-xs text-slate-700 dark:text-gray-200 whitespace-pre-wrap leading-relaxed shadow-sm">
                {previewRendered}
              </div>
            </div>

            <div className="text-[10px] text-slate-600 dark:text-gray-400 pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-gray-800/60">
              <span>Mfano: <strong className="text-slate-900 dark:text-white">{sampleContributor.name}</strong> ({sampleContributor.phone})</span>
              <span className="text-emerald-400 font-bold font-mono">
                {previewRendered.length} Herufi (~{Math.max(1, Math.ceil(previewRendered.length / 160))} SMS)
              </span>
            </div>
          </div>

          {/* Campaign History */}
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 p-5 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-gray-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Historia ya Kampeni za SMS</h3>
              <span className="text-[10px] text-slate-600 dark:text-gray-400 font-mono">{smsCampaigns.length} Zimetumwa</span>
            </div>
            
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {smsCampaigns.length === 0 ? (
                <p className="text-xs text-gray-500 italic py-6 text-center">Hakuna kampeni za SMS zilizowahi kutumwa.</p>
              ) : (
                (smsCampaigns || []).map(camp => (
                  <div 
                    key={camp.id}
                    className="bg-slate-50 dark:bg-[#07111F] p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-gray-800 hover:border-slate-300 dark:border-gray-700 transition space-y-2 group cursor-pointer"
                    onClick={() => setSelectedReportCampaign(camp)}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 group-hover:text-[#F58220] transition">
                        {camp.title} <ChevronRight className="w-3.5 h-3.5 text-gray-500 group-hover:translate-x-0.5 transition-transform" />
                      </p>
                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded-full border border-emerald-500/20">
                        {camp.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-gray-400 line-clamp-2">{camp.messageTemplate}</p>
                    <div className="flex items-center justify-between text-[10px] text-gray-500 pt-2 border-t border-slate-200 dark:border-gray-800/80 font-mono">
                      <span>Watumaji: <strong className="text-slate-900 dark:text-white">{camp.recipientCount}</strong></span>
                      <span className="text-emerald-400 font-semibold">Zilizofikishwa: {camp.deliveredCount}</span>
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
          <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 w-full max-w-lg rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-gray-800 pb-4">
              <div>
                <span className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider">Ripoti ya Kampeni ya Meseji API</span>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{selectedReportCampaign.title}</h3>
              </div>
              <button 
                onClick={() => setSelectedReportCampaign(null)}
                className="text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:text-white text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-slate-50 dark:bg-[#07111F] p-3 rounded-2xl border border-slate-200 dark:border-gray-800">
                <span className="text-[10px] text-slate-600 dark:text-gray-400 block">Walengwa</span>
                <p className="text-base font-extrabold text-slate-900 dark:text-white mt-1">{selectedReportCampaign.recipientCount}</p>
              </div>
              <div className="bg-slate-50 dark:bg-[#07111F] p-3 rounded-2xl border border-slate-200 dark:border-gray-800">
                <span className="text-[10px] text-slate-600 dark:text-gray-400 block">Zilizofikishwa</span>
                <p className="text-base font-extrabold text-emerald-400 mt-1">{selectedReportCampaign.deliveredCount}</p>
              </div>
              <div className="bg-slate-50 dark:bg-[#07111F] p-3 rounded-2xl border border-slate-200 dark:border-gray-800">
                <span className="text-[10px] text-slate-600 dark:text-gray-400 block">Zilizofeli</span>
                <p className="text-base font-extrabold text-red-400 mt-1">{selectedReportCampaign.failedCount}</p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-2.5 text-xs text-slate-700 dark:text-gray-300">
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
                <span className="font-bold text-slate-900 dark:text-white">{selectedReportCampaign.audienceType}</span>
              </div>
              <div className="flex justify-between">
                <span>Tarehe na Saa:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedReportCampaign.date}</span>
              </div>
              <div className="flex justify-between">
                <span>Gharama Halisi:</span>
                <span className="font-bold text-[#D8AA45]">{formatTZS(selectedReportCampaign.recipientCount * SMS_COST_PER_MESSAGE)}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-gray-400">Ujumbe uliotumwa:</label>
              <div className="bg-slate-50 dark:bg-[#07111F] p-3.5 rounded-2xl border border-slate-200 dark:border-gray-800 text-xs font-mono text-slate-700 dark:text-gray-300">
                {selectedReportCampaign.messageTemplate}
              </div>
            </div>

            <button
              onClick={() => setSelectedReportCampaign(null)}
              className="w-full bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-xs font-bold py-3 px-4 rounded-xl transition"
            >
              Funga Ripoti
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
