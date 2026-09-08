import React from 'react';
import { EventModel, Contributor, Payment, Task, Meeting, AppNotification } from '../types';
import { formatTZS, calculateContributorStats } from '../utils';
import { useLanguage } from '../lib/LanguageContext';
import { 
  Users, 
  HandCoins, 
  Receipt, 
  TrendingUp, 
  AlertTriangle, 
  Plus, 
  MessageSquare, 
  Calendar, 
  CheckSquare, 
  ArrowRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Activity,
  Zap,
  Award
} from 'lucide-react';

interface DashboardViewProps {
  currentEvent?: EventModel;
  event?: EventModel;
  contributors: Contributor[];
  payments: Payment[];
  tasks: Task[];
  meetings?: Meeting[];
  committee?: any[];
  announcements?: any[];
  totalPledged?: number;
  totalPaid?: number;
  totalBalance?: number;
  progressPercentage?: number;
  onNavigate?: (tab: any) => void;
  onNavigateTab?: (tab: any) => void;
  onOpenAddContributor?: () => void;
  onOpenRecordPayment?: () => void;
  onOpenAddTask?: () => void;
  onOpenScheduleMeeting?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-slate-900 dark:text-white">Hakuna tukio lililochaguliwa.</div>;

  const onNavigate = props.onNavigate || props.onNavigateTab || (() => {});
  const onOpenAddContributor = props.onOpenAddContributor || (() => onNavigate('contributors'));
  const onOpenRecordPayment = props.onOpenRecordPayment || (() => {});
  const onOpenAddTask = props.onOpenAddTask || (() => onNavigate('tasks'));
  const onOpenScheduleMeeting = props.onOpenScheduleMeeting || (() => onNavigate('meetings'));
  const { t } = useLanguage();

  const contributors = props.contributors || [];
  const payments = props.payments || [];
  const tasks = props.tasks || [];
  const meetings = props.meetings || [];
  // Financial calculations
  const totalPledged = contributors.reduce((sum, c) => sum + c.pledgedAmount, 0);
  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const outstanding = Math.max(0, totalPledged - totalCollected);
  const remainingTarget = Math.max(0, currentEvent.targetAmount - totalCollected);
  const progressPercentage = currentEvent.targetAmount > 0 
    ? Math.min(100, Math.round((totalCollected / currentEvent.targetAmount) * 100))
    : 0;

  // Contributor stats
  let fullyPaidCount = 0;
  let partiallyPaidCount = 0;
  let noPaymentCount = 0;

  contributors.forEach(c => {
    const stats = calculateContributorStats(c.id, payments, c.pledgedAmount);
    if (stats.status === 'Paid') fullyPaidCount++;
    else if (stats.status === 'Partial') partiallyPaidCount++;
    else if (stats.status === 'Not Paid') noPaymentCount++;
  });

  const overdueTasks = (tasks || []).filter(t => t.status !== 'Completed' && t.status !== 'Cancelled');
  const upcomingMeetings = (meetings || []).filter(m => m.status === 'Upcoming');

  // Live feed of the last 5 financial actions (payments, contributions)
  const recentFinancialActions = React.useMemo(() => {
    interface ActionItem {
      id: string;
      type: 'PAYMENT' | 'CONTRIBUTION';
      title: string;
      contributorName: string;
      amount: number;
      date: string;
      timestamp: number;
      detail?: string;
      reference?: string;
    }

    const list: ActionItem[] = [];

    // Process payments
    (payments || []).forEach(p => {
      const contributor = (contributors || []).find(c => c.id === p.contributorId);
      const name = p.contributorName || contributor?.name || 'Mchangiaji';
      let tMs = 0;
      if (p.createdAt) {
        tMs = new Date(p.createdAt).getTime();
      } else if (p.date) {
        tMs = new Date(p.date).getTime();
      }
      if (isNaN(tMs) || tMs === 0) tMs = Date.now();

      list.push({
        id: `pay-${p.id}`,
        type: 'PAYMENT',
        title: 'Malipo ya Mchango',
        contributorName: name,
        amount: p.amount || 0,
        date: p.date || 'Hivi Karibuni',
        timestamp: tMs,
        detail: p.method,
        reference: p.reference
      });
    });

    // Process contributions (pledges)
    (contributors || []).forEach(c => {
      if (c.pledgedAmount > 0) {
        let tMs = 0;
        if (c.createdAt) {
          tMs = new Date(c.createdAt).getTime();
        }
        if (isNaN(tMs) || tMs === 0) tMs = Date.now() - 5000;

        list.push({
          id: `pledge-${c.id}`,
          type: 'CONTRIBUTION',
          title: 'Ahadi Mpya ya Mchango',
          contributorName: c.name,
          amount: c.pledgedAmount,
          date: c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Hivi Karibuni',
          timestamp: tMs,
          detail: c.category
        });
      }
    });

    list.sort((a, b) => b.timestamp - a.timestamp);
    return list.slice(0, 5);
  }, [payments, contributors]);

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      
      {/* Event Banner */}
      <div className="bg-gradient-to-r from-[#07111F] via-[#0B1B2D] to-[#132842] border border-slate-200 dark:border-gray-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-xl text-slate-900 dark:text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#F58220]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 bg-[#F58220]/20 text-[#F58220] border border-[#F58220]/30 text-[11px] sm:text-xs font-semibold rounded-full">
                {currentEvent.eventType}
              </span>
              <span className="text-[11px] sm:text-xs text-slate-600 dark:text-gray-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#D8AA45] shrink-0" /> {currentEvent.date} • {currentEvent.location}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">{currentEvent.name}</h1>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-gray-300 max-w-2xl leading-relaxed">{currentEvent.description || 'Simamia michango, kamati na maendeleo ya tukio hili.'}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
            <button
              onClick={() => onNavigate('progress')}
              className="bg-[#F58220] hover:bg-[#E07218] active:scale-[0.98] text-slate-900 dark:text-white text-xs sm:text-sm font-bold px-4 sm:px-5 py-3 rounded-xl sm:rounded-2xl shadow-lg shadow-[#F58220]/25 transition flex items-center justify-center gap-2 min-h-[44px]"
            >
              <TrendingUp className="w-4 h-4 shrink-0" /> Shiriki Maendeleo (WhatsApp)
            </button>
            <button
              onClick={() => onNavigate('sms')}
              className="bg-white dark:bg-[#0B1B2D] hover:bg-slate-100 dark:hover:bg-[#122740] active:scale-[0.98] border border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-xl sm:rounded-2xl transition flex items-center justify-center gap-2 min-h-[44px]"
            >
              <MessageSquare className="w-4 h-4 text-[#D8AA45] shrink-0" /> Tuma SMS
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3">
        <p className="text-[11px] sm:text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">Vitendo vya Haraka (Quick Actions)</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          <button
            onClick={onOpenAddContributor}
            className="bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800/80 active:scale-95 border border-slate-200 dark:border-gray-800 p-3 sm:p-3.5 rounded-xl sm:rounded-2xl text-left transition flex flex-col justify-between min-h-[64px] sm:min-h-[72px] group"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F58220]/15 flex items-center justify-center text-[#F58220] mb-2 group-hover:scale-105 transition shrink-0">
              <Plus className="w-4 h-4" />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-900 dark:text-white leading-tight">Ongeza Mchangiaji</span>
          </button>

          <button
            onClick={onOpenRecordPayment}
            className="bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800/80 active:scale-95 border border-slate-200 dark:border-gray-800 p-3 sm:p-3.5 rounded-xl sm:rounded-2xl text-left transition flex flex-col justify-between min-h-[64px] sm:min-h-[72px] group"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-400 mb-2 group-hover:scale-105 transition shrink-0">
              <Receipt className="w-4 h-4" />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-900 dark:text-white leading-tight">Rekodi Malipo</span>
          </button>

          <button
            onClick={() => onNavigate('sms')}
            className="bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800/80 active:scale-95 border border-slate-200 dark:border-gray-800 p-3 sm:p-3.5 rounded-xl sm:rounded-2xl text-left transition flex flex-col justify-between min-h-[64px] sm:min-h-[72px] group"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#D8AA45]/15 flex items-center justify-center text-[#D8AA45] mb-2 group-hover:scale-105 transition shrink-0">
              <MessageSquare className="w-4 h-4" />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-900 dark:text-white leading-tight">Tuma SMS</span>
          </button>

          <button
            onClick={() => onNavigate('honor-roll')}
            className="bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800/80 active:scale-95 border border-amber-500/30 p-3 sm:p-3.5 rounded-xl sm:rounded-2xl text-left transition flex flex-col justify-between min-h-[64px] sm:min-h-[72px] group"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-400 mb-2 group-hover:scale-105 transition shrink-0">
              <Award className="w-4 h-4 text-[#D8AA45]" />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-amber-300 leading-tight">Ukuta wa Heshima</span>
          </button>

          <button
            onClick={() => onNavigate('progress')}
            className="bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800/80 active:scale-95 border border-slate-200 dark:border-gray-800 p-3 sm:p-3.5 rounded-xl sm:rounded-2xl text-left transition flex flex-col justify-between min-h-[64px] sm:min-h-[72px] group"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-500/15 flex items-center justify-center text-blue-400 mb-2 group-hover:scale-105 transition shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-900 dark:text-white leading-tight">Shiriki Maendeleo</span>
          </button>

          <button
            onClick={onOpenAddTask}
            className="bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800/80 active:scale-95 border border-slate-200 dark:border-gray-800 p-3 sm:p-3.5 rounded-xl sm:rounded-2xl text-left transition flex flex-col justify-between min-h-[64px] sm:min-h-[72px] group"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-purple-500/15 flex items-center justify-center text-purple-400 mb-2 group-hover:scale-105 transition shrink-0">
              <CheckSquare className="w-4 h-4" />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-900 dark:text-white leading-tight">Ongeza Jukumu</span>
          </button>

          <button
            onClick={onOpenScheduleMeeting}
            className="bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800/80 active:scale-95 border border-slate-200 dark:border-gray-800 p-3 sm:p-3.5 rounded-xl sm:rounded-2xl text-left transition flex flex-col justify-between min-h-[64px] sm:min-h-[72px] group"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-400 mb-2 group-hover:scale-105 transition shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-900 dark:text-white leading-tight">Panga Mkutano</span>
          </button>
        </div>
      </div>

      {/* Attention Alerts */}
      {(noPaymentCount > 0 || partiallyPaidCount > 0 || overdueTasks.length > 0) && (
        <div className="space-y-3">
          <h3 className="text-[11px] sm:text-xs font-bold text-slate-600 dark:text-gray-400 uppercase tracking-wider">Taarifa za Kuzingatia (Attention & Alerts)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {noPaymentCount > 0 && (
              <div className="bg-white dark:bg-[#0B1B2D] border border-amber-500/30 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">Wachangiaji Hawajalipa</h4>
                    <p className="text-[11px] sm:text-xs text-slate-700 dark:text-gray-300 mt-0.5">Wachangiaji <strong className="text-amber-400">{noPaymentCount}</strong> bado hawajafanya malipo.</p>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('contributors')}
                  className="text-xs font-bold text-[#F58220] hover:underline flex items-center gap-1 shrink-0 p-2 min-h-[40px]"
                >
                  Tazama <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {partiallyPaidCount > 0 && (
              <div className="bg-white dark:bg-[#0B1B2D] border border-blue-500/30 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">Salio la Ahadi</h4>
                    <p className="text-[11px] sm:text-xs text-slate-700 dark:text-gray-300 mt-0.5">Wachangiaji <strong className="text-blue-400">{partiallyPaidCount}</strong> wana salio linalosubiri.</p>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('contributors')}
                  className="text-xs font-bold text-[#F58220] hover:underline flex items-center gap-1 shrink-0 p-2 min-h-[40px]"
                >
                  Tazama <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recent Activity Widget */}
      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-gray-800 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block absolute inset-0 animate-ping opacity-75"></span>
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#F58220]" /> {t('recentActivity', 'Shughuli za Hivi Karibuni')}
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-gray-400">Live feed ya vitendo 5 vya mwisho vya kifedha (malipo & ahadi)</p>
            </div>
          </div>
          <span className="text-[10px] sm:text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5">
            <Zap className="w-3 h-3 text-emerald-400" /> Live Feed (5 Last)
          </span>
        </div>

        {recentFinancialActions.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-600 dark:text-gray-400 bg-slate-50 dark:bg-[#07111F] rounded-2xl border border-slate-200 dark:border-gray-800">
            Hakuna shughuli mpya za kifedha zilizorekodiwa kwa sasa.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {recentFinancialActions.map(action => (
              <div 
                key={action.id} 
                className="bg-slate-50 dark:bg-[#07111F] p-3.5 rounded-2xl border border-slate-200 dark:border-gray-800/90 hover:border-slate-300 dark:border-gray-700 transition flex flex-col justify-between space-y-2 group shadow-sm"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                    action.type === 'PAYMENT' 
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                      : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  }`}>
                    {action.type === 'PAYMENT' ? (
                      <Receipt className="w-4 h-4" />
                    ) : (
                      <HandCoins className="w-4 h-4" />
                    )}
                  </div>
                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    action.type === 'PAYMENT'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/20'
                  }`}>
                    {action.type === 'PAYMENT' ? 'Malipo' : 'Ahadi'}
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-[#F58220] transition">{action.contributorName}</p>
                  <p className="text-[10px] text-slate-600 dark:text-gray-400 truncate mt-0.5">
                    {action.detail ? `${action.detail} • ` : ''}{action.date}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-gray-800/80 flex items-center justify-between">
                  <span className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">
                    {action.type === 'PAYMENT' ? 'Iliyolipwa' : 'Ahadi'}
                  </span>
                  <p className={`text-xs sm:text-sm font-extrabold font-mono ${
                    action.type === 'PAYMENT' ? 'text-emerald-400' : 'text-amber-400'
                  }`}>
                    {action.type === 'PAYMENT' ? '+' : ''}{formatTZS(action.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Contribution Progress & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        
        {/* Progress Card */}
        <div className="lg:col-span-8 bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 sm:mb-6 gap-2">
              <div>
                <span className="text-[10px] sm:text-xs text-slate-600 dark:text-gray-400 uppercase font-semibold block">Maendeleo ya Mchango</span>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">Zilizokusanywa vs Lengo</h3>
              </div>
              <span className="text-xl sm:text-2xl font-extrabold text-[#D8AA45] font-mono shrink-0">{progressPercentage}%</span>
            </div>

            {/* Visual Progress Bar */}
            <div className="space-y-2 mb-5 sm:mb-6">
              <div className="w-full bg-slate-50 dark:bg-[#07111F] h-3.5 sm:h-4 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-gray-800">
                <div 
                  className="bg-gradient-to-r from-[#F58220] via-[#FF9A3D] to-[#D8AA45] h-full rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] sm:text-xs text-slate-600 dark:text-gray-400 font-medium font-mono">
                <span>0%</span>
                <span>Lengo: {formatTZS(currentEvent.targetAmount)}</span>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 pt-4 border-t border-slate-200 dark:border-gray-800">
              <div className="bg-slate-50 dark:bg-[#07111F] p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-gray-800/80 flex flex-col justify-between">
                <span className="text-[10px] sm:text-xs text-slate-600 dark:text-gray-400 block">{t('totalCollected', 'Zilizokusanywa')}</span>
                <p className="text-sm sm:text-base lg:text-xl font-extrabold text-emerald-400 mt-1 font-mono break-all">{formatTZS(totalCollected)}</p>
              </div>
              <div className="bg-slate-50 dark:bg-[#07111F] p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-gray-800/80 flex flex-col justify-between">
                <span className="text-[10px] sm:text-xs text-slate-600 dark:text-gray-400 block">{t('totalPledged', 'Ahadi Zote')}</span>
                <p className="text-sm sm:text-base lg:text-xl font-extrabold text-slate-900 dark:text-white mt-1 font-mono break-all">{formatTZS(totalPledged)}</p>
              </div>
              <div className="bg-slate-50 dark:bg-[#07111F] p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-gray-800/80 flex flex-col justify-between">
                <span className="text-[10px] sm:text-xs text-slate-600 dark:text-gray-400 block">{t('outstanding', 'Salio la Ahadi')}</span>
                <p className="text-sm sm:text-base lg:text-xl font-extrabold text-amber-400 mt-1 font-mono break-all">{formatTZS(outstanding)}</p>
              </div>
              <div className="bg-slate-50 dark:bg-[#07111F] p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-gray-800/80 flex flex-col justify-between">
                <span className="text-[10px] sm:text-xs text-slate-600 dark:text-gray-400 block">Kimebaki (Lengo)</span>
                <p className="text-sm sm:text-base lg:text-xl font-extrabold text-[#D8AA45] mt-1 font-mono break-all">{formatTZS(remainingTarget)}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 sm:mt-6 pt-3.5 sm:pt-4 border-t border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-[11px] text-slate-600 dark:text-gray-400">Takwimu zinasasishwa kiotomatiki kutoka kwa malipo yaliyorekodiwa.</span>
            <button
              onClick={() => onNavigate('progress')}
              className="text-xs font-bold text-[#F58220] hover:underline flex items-center gap-1 shrink-0 self-start sm:self-auto py-1"
            >
              Fungua Kituo cha Maendeleo <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Contributor Breakdown */}
        <div className="lg:col-span-4 bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-3.5 sm:mb-4">Takwimu za Wachangiaji</h3>
            <div className="space-y-2.5 sm:space-y-3.5">
              <div className="bg-slate-50 dark:bg-[#07111F] p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-gray-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold text-xs shrink-0">
                    {contributors.length}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">Jumla ya Wachangiaji</p>
                    <p className="text-[10px] sm:text-[11px] text-slate-600 dark:text-gray-400">Orodha kuu</p>
                  </div>
                </div>
                <button onClick={() => onNavigate('contributors')} className="text-xs font-bold text-[#F58220] hover:underline shrink-0 p-1 min-h-[36px] flex items-center">Tazama</button>
              </div>

              <div className="bg-slate-50 dark:bg-[#07111F] p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-gray-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                    {fullyPaidCount}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">Waliomaliza (Paid)</p>
                    <p className="text-[10px] sm:text-[11px] text-emerald-400">100% Imelipwa</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-400 font-mono shrink-0">{Math.round((fullyPaidCount / (contributors.length || 1)) * 100)}%</span>
              </div>

              <div className="bg-slate-50 dark:bg-[#07111F] p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-gray-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
                    {partiallyPaidCount}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">Waliolipa Nusu (Partial)</p>
                    <p className="text-[10px] sm:text-[11px] text-amber-400">Wana salio</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-amber-400 font-mono shrink-0">{Math.round((partiallyPaidCount / (contributors.length || 1)) * 100)}%</span>
              </div>

              <div className="bg-slate-50 dark:bg-[#07111F] p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-gray-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center font-bold text-xs shrink-0">
                    {noPaymentCount}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">Hawajalipa Kabisa</p>
                    <p className="text-[10px] sm:text-[11px] text-rose-400">0 TSh ilipokelewa</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-rose-400 font-mono shrink-0">{Math.round((noPaymentCount / (contributors.length || 1)) * 100)}%</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('contributors')}
            className="mt-5 sm:mt-6 w-full bg-slate-50 dark:bg-[#07111F] hover:bg-slate-200 dark:hover:bg-gray-800 active:scale-[0.98] border border-slate-200 dark:border-gray-800 py-3 rounded-xl text-xs font-bold text-slate-900 dark:text-white transition text-center min-h-[44px] flex items-center justify-center"
          >
            Simamia Wachangiaji Wote
          </button>
        </div>

      </div>

      {/* Bottom Section: Recent Payments & Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        
        {/* Recent Payments */}
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl">
          <div className="flex items-center justify-between mb-3.5 sm:mb-4">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Malipo ya Hivi Karibuni</h3>
            <button onClick={() => onNavigate('payments')} className="text-xs font-bold text-[#F58220] hover:underline p-1">Orodha yote</button>
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            {(payments || []).slice(0, 5).map(pay => {
              const contributor = (contributors || []).find(c => c.id === pay.contributorId);
              return (
                <div key={pay.id} className="bg-slate-50 dark:bg-[#07111F] p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-gray-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0">
                      <Receipt className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{contributor?.name || 'Mchangiaji'}</p>
                      <p className="text-[10px] sm:text-[11px] text-slate-600 dark:text-gray-400 truncate">{pay.method} • {pay.date}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs sm:text-sm font-bold text-emerald-400 font-mono">+{formatTZS(pay.amount)}</p>
                    <span className="text-[10px] text-gray-500 block truncate max-w-[100px]">{pay.reference || 'Imerekodiwa'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Meetings & Tasks */}
        <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl">
          <div className="flex items-center justify-between mb-3.5 sm:mb-4">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Mikutano na Majukumu</h3>
            <button onClick={() => onNavigate('tasks')} className="text-xs font-bold text-[#F58220] hover:underline p-1">Tazama yote</button>
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            {(meetings || []).map(meet => (
              <div key={meet.id} className="bg-slate-50 dark:bg-[#07111F] p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-gray-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{meet.title}</p>
                    <p className="text-[10px] sm:text-[11px] text-slate-600 dark:text-gray-400 truncate">{meet.date} saa {meet.time} • {meet.location}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-amber-500/15 text-amber-400 text-[10px] font-bold rounded-full shrink-0">
                  {meet.status}
                </span>
              </div>
            ))}

            {(tasks || []).slice(0, 3).map(task => (
              <div key={task.id} className="bg-slate-50 dark:bg-[#07111F] p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-gray-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0">
                    <CheckSquare className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate max-w-[140px] sm:max-w-xs">{task.title}</p>
                    <p className="text-[10px] sm:text-[11px] text-slate-600 dark:text-gray-400 truncate">Kwa: {task.assignedTo} • Mwisho: {task.dueDate}</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full shrink-0 ${
                  task.status === 'Completed' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-blue-500/15 text-blue-400'
                }`}>
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
