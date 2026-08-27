import React from 'react';
import { EventModel, Contributor, Payment, Task, Meeting, AppNotification } from '../types';
import { formatTZS, calculateContributorStats } from '../utils';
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
  AlertCircle 
} from 'lucide-react';

interface DashboardViewProps {
  currentEvent?: EventModel;
  event?: EventModel;
  contributors: Contributor[];
  payments: Payment[];
  tasks: Task[];
  meetings: Meeting[];
  onNavigate: (tab: any) => void;
  onOpenAddContributor: () => void;
  onOpenRecordPayment: () => void;
  onOpenAddTask: () => void;
  onOpenScheduleMeeting: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) return <div className="p-6 text-white">Hakuna tukio lililochaguliwa.</div>;
  const {
    contributors,
    payments,
    tasks,
    meetings,
    onNavigate,
    onOpenAddContributor,
    onOpenRecordPayment,
    onOpenAddTask,
    onOpenScheduleMeeting,
  } = props;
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

  const overdueTasks = tasks.filter(t => t.status !== 'Completed' && t.status !== 'Cancelled');
  const upcomingMeetings = meetings.filter(m => m.status === 'Upcoming');

  return (
    <div className="space-y-8 pb-12">
      
      {/* Event Banner */}
      <div className="bg-gradient-to-r from-[#07111F] via-[#0B1B2D] to-[#132842] border border-gray-800 rounded-3xl p-6 sm:p-8 shadow-xl text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#F58220]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-[#F58220]/20 text-[#F58220] border border-[#F58220]/30 text-xs font-semibold rounded-full">
                {currentEvent.eventType}
              </span>
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#D8AA45]" /> {currentEvent.date} • {currentEvent.location}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{currentEvent.name}</h1>
            <p className="text-sm text-gray-300 mt-1 max-w-2xl">{currentEvent.description || 'Simamia michango, kamati na maendeleo ya tukio hili.'}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('progress')}
              className="bg-[#F58220] hover:bg-[#E07218] text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-xl shadow-lg shadow-[#F58220]/30 transition flex items-center gap-2"
            >
              <TrendingUp className="w-4 h-4" /> Shiriki Maendeleo (WhatsApp)
            </button>
            <button
              onClick={() => onNavigate('sms')}
              className="bg-[#0B1B2D] hover:bg-[#122740] border border-gray-700 text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-xl transition flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-[#D8AA45]" /> Tuma SMS
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="bg-[#0B1B2D] border border-gray-800 rounded-2xl p-4 sm:p-5 shadow-lg">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Vitendo vya Haraka (Quick Actions)</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            onClick={onOpenAddContributor}
            className="bg-[#07111F] hover:bg-gray-800/80 border border-gray-800 p-3 rounded-xl text-left transition flex flex-col justify-between group"
          >
            <div className="w-8 h-8 rounded-lg bg-[#F58220]/10 flex items-center justify-center text-[#F58220] mb-2 group-hover:scale-105 transition">
              <Plus className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-white">Ongeza Mchangiaji</span>
          </button>

          <button
            onClick={onOpenRecordPayment}
            className="bg-[#07111F] hover:bg-gray-800/80 border border-gray-800 p-3 rounded-xl text-left transition flex flex-col justify-between group"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-2 group-hover:scale-105 transition">
              <Receipt className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-white">Rekodi Malipo</span>
          </button>

          <button
            onClick={() => onNavigate('sms')}
            className="bg-[#07111F] hover:bg-gray-800/80 border border-gray-800 p-3 rounded-xl text-left transition flex flex-col justify-between group"
          >
            <div className="w-8 h-8 rounded-lg bg-[#D8AA45]/10 flex items-center justify-center text-[#D8AA45] mb-2 group-hover:scale-105 transition">
              <MessageSquare className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-white">Tuma SMS</span>
          </button>

          <button
            onClick={() => onNavigate('progress')}
            className="bg-[#07111F] hover:bg-gray-800/80 border border-gray-800 p-3 rounded-xl text-left transition flex flex-col justify-between group"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 mb-2 group-hover:scale-105 transition">
              <TrendingUp className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-white">Shiriki Maendeleo</span>
          </button>

          <button
            onClick={onOpenAddTask}
            className="bg-[#07111F] hover:bg-gray-800/80 border border-gray-800 p-3 rounded-xl text-left transition flex flex-col justify-between group"
          >
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 mb-2 group-hover:scale-105 transition">
              <CheckSquare className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-white">Ongeza Jukumu</span>
          </button>

          <button
            onClick={onOpenScheduleMeeting}
            className="bg-[#07111F] hover:bg-gray-800/80 border border-gray-800 p-3 rounded-xl text-left transition flex flex-col justify-between group"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 mb-2 group-hover:scale-105 transition">
              <Calendar className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-white">Panga Mkutano</span>
          </button>
        </div>
      </div>

      {/* Attention Alerts */}
      {(noPaymentCount > 0 || partiallyPaidCount > 0 || overdueTasks.length > 0) && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Taarifa za Kuzingatia (Attention & Alerts)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {noPaymentCount > 0 && (
              <div className="bg-[#0B1B2D] border border-amber-500/30 p-4 rounded-2xl flex items-start justify-between shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Wachangiaji Hawajalipa</h4>
                    <p className="text-xs text-gray-300 mt-0.5">Wachangiaji <strong className="text-amber-400">{noPaymentCount}</strong> bado hawajafanya malipo yoyote.</p>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('contributors')}
                  className="text-xs font-bold text-[#F58220] hover:underline flex items-center gap-1 shrink-0"
                >
                  Tazama <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {partiallyPaidCount > 0 && (
              <div className="bg-[#0B1B2D] border border-blue-500/30 p-4 rounded-2xl flex items-start justify-between shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Salio la Ahadi</h4>
                    <p className="text-xs text-gray-300 mt-0.5">Wachangiaji <strong className="text-blue-400">{partiallyPaidCount}</strong> wana salio linalosubiri kulipwa.</p>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('contributors')}
                  className="text-xs font-bold text-[#F58220] hover:underline flex items-center gap-1 shrink-0"
                >
                  Tazama <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Contribution Progress & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Progress Card */}
        <div className="lg:col-span-8 bg-[#0B1B2D] border border-gray-800 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs text-gray-400 uppercase font-semibold">Maendeleo ya Mchango (Contribution Progress)</span>
                <h3 className="text-xl font-bold text-white mt-0.5">Zilizokusanywa vs Lengo</h3>
              </div>
              <span className="text-2xl font-extrabold text-[#D8AA45]">{progressPercentage}%</span>
            </div>

            {/* Visual Progress Bar */}
            <div className="space-y-2 mb-6">
              <div className="w-full bg-[#07111F] h-4 rounded-full overflow-hidden p-0.5 border border-gray-800">
                <div 
                  className="bg-gradient-to-r from-[#F58220] via-[#FF9A3D] to-[#D8AA45] h-full rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-gray-400 font-medium">
                <span>0%</span>
                <span>Lengo: {formatTZS(currentEvent.targetAmount)}</span>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-gray-800">
              <div className="bg-[#07111F] p-4 rounded-2xl border border-gray-800/80">
                <span className="text-xs text-gray-400 block">Zilizokusanywa</span>
                <p className="text-lg sm:text-xl font-extrabold text-emerald-400 mt-1">{formatTZS(totalCollected)}</p>
              </div>
              <div className="bg-[#07111F] p-4 rounded-2xl border border-gray-800/80">
                <span className="text-xs text-gray-400 block">Ahadi Zote</span>
                <p className="text-lg sm:text-xl font-extrabold text-white mt-1">{formatTZS(totalPledged)}</p>
              </div>
              <div className="bg-[#07111F] p-4 rounded-2xl border border-gray-800/80">
                <span className="text-xs text-gray-400 block">Salio la Ahadi</span>
                <p className="text-lg sm:text-xl font-extrabold text-amber-400 mt-1">{formatTZS(outstanding)}</p>
              </div>
              <div className="bg-[#07111F] p-4 rounded-2xl border border-gray-800/80">
                <span className="text-xs text-gray-400 block">Kimebaki (Lengo)</span>
                <p className="text-lg sm:text-xl font-extrabold text-[#D8AA45] mt-1">{formatTZS(remainingTarget)}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-800 flex items-center justify-between">
            <span className="text-xs text-gray-400">Takwimu zinasasishwa kiotomatiki kutoka kwa malipo yaliyorekodiwa.</span>
            <button
              onClick={() => onNavigate('progress')}
              className="text-xs font-bold text-[#F58220] hover:underline flex items-center gap-1"
            >
              Fungua Kituo cha Maendeleo <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Contributor Breakdown */}
        <div className="lg:col-span-4 bg-[#0B1B2D] border border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-4">Takwimu za Wachangiaji</h3>
            <div className="space-y-3.5">
              <div className="bg-[#07111F] p-3.5 rounded-2xl border border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold text-xs">
                    {contributors.length}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Jumla ya Wachangiaji</p>
                    <p className="text-[11px] text-gray-400">Orodha kuu</p>
                  </div>
                </div>
                <button onClick={() => onNavigate('contributors')} className="text-xs font-bold text-[#F58220]">Tazama</button>
              </div>

              <div className="bg-[#07111F] p-3.5 rounded-2xl border border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs">
                    {fullyPaidCount}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Waliomaliza (Paid)</p>
                    <p className="text-[11px] text-emerald-400">100% Imelipwa</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-400">{Math.round((fullyPaidCount / (contributors.length || 1)) * 100)}%</span>
              </div>

              <div className="bg-[#07111F] p-3.5 rounded-2xl border border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold text-xs">
                    {partiallyPaidCount}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Waliolipa Nusu (Partial)</p>
                    <p className="text-[11px] text-amber-400">Wana salio</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-amber-400">{Math.round((partiallyPaidCount / (contributors.length || 1)) * 100)}%</span>
              </div>

              <div className="bg-[#07111F] p-3.5 rounded-2xl border border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center font-bold text-xs">
                    {noPaymentCount}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Hawajalipa Kabisa</p>
                    <p className="text-[11px] text-rose-400">0 TSh ilipokelewa</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-rose-400">{Math.round((noPaymentCount / (contributors.length || 1)) * 100)}%</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('contributors')}
            className="mt-6 w-full bg-[#07111F] hover:bg-gray-800 border border-gray-800 py-2.5 rounded-xl text-xs font-bold text-white transition text-center"
          >
            Simamia Wachangiaji Wote
          </button>
        </div>

      </div>

      {/* Bottom Section: Recent Payments & Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Payments */}
        <div className="bg-[#0B1B2D] border border-gray-800 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white">Malipo ya Hivi Karibuni</h3>
            <button onClick={() => onNavigate('payments')} className="text-xs font-bold text-[#F58220] hover:underline">Orodha yote</button>
          </div>

          <div className="space-y-3">
            {payments.slice(0, 5).map(pay => {
              const contributor = contributors.find(c => c.id === pay.contributorId);
              return (
                <div key={pay.id} className="bg-[#07111F] p-3.5 rounded-2xl border border-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-sm">
                      <Receipt className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">{contributor?.name || 'Mchangiaji'}</p>
                      <p className="text-[11px] text-gray-400">{pay.method} • {pay.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-emerald-400">+{formatTZS(pay.amount)}</p>
                    <span className="text-[10px] text-gray-500">{pay.reference || 'Imerekodiwa'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Meetings & Tasks */}
        <div className="bg-[#0B1B2D] border border-gray-800 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white">Mikutano na Majukumu</h3>
            <button onClick={() => onNavigate('tasks')} className="text-xs font-bold text-[#F58220] hover:underline">Tazama yote</button>
          </div>

          <div className="space-y-3">
            {meetings.map(meet => (
              <div key={meet.id} className="bg-[#07111F] p-3.5 rounded-2xl border border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">{meet.title}</p>
                    <p className="text-[11px] text-gray-400">{meet.date} saa {meet.time} • {meet.location}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 text-[10px] font-bold rounded-full">
                  {meet.status}
                </span>
              </div>
            ))}

            {tasks.slice(0, 3).map(task => (
              <div key={task.id} className="bg-[#07111F] p-3.5 rounded-2xl border border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                    <CheckSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white truncate max-w-[180px] sm:max-w-xs">{task.title}</p>
                    <p className="text-[11px] text-gray-400">Kwa: {task.assignedTo} • Mwisho: {task.dueDate}</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${
                  task.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-500/10 text-blue-400'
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
