import React, { useState } from 'react';
import { EventModel, Contributor, Payment } from '../types';
import { formatTZS } from '../utils';
import { 
  Award, 
  Crown, 
  Trophy, 
  Medal, 
  Star, 
  Sparkles, 
  CheckCircle2, 
  Search, 
  Filter, 
  Share2, 
  Copy, 
  Check, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  Zap, 
  Flame,
  Heart,
  MessageSquare
} from 'lucide-react';

interface HonorRollViewProps {
  currentEvent?: EventModel;
  event?: EventModel;
  contributors: Contributor[];
  payments: Payment[];
}

export type BadgeType = 
  | 'PLATINUM' 
  | 'GOLD' 
  | 'SILVER' 
  | 'BRONZE' 
  | 'TARGET_MET' 
  | 'CATEGORY_HERO' 
  | 'EARLY_BIRD';

export interface ContributorHonor {
  contributor: Contributor;
  totalPaid: number;
  pledgedAmount: number;
  percentagePaid: number;
  isFullyPaid: boolean;
  rank: number;
  isCategoryHero: boolean;
  badges: {
    type: BadgeType;
    label: string;
    icon: string;
    color: string;
    bg: string;
  }[];
}

export const HonorRollView: React.FC<HonorRollViewProps> = (props) => {
  const currentEvent = props.currentEvent || props.event;
  if (!currentEvent) {
    return (
      <div className="p-8 text-center text-slate-600 dark:text-gray-400 bg-[#0F243A] rounded-2xl border border-slate-200 dark:border-gray-800">
        Hakuna tukio lililochaguliwa kwa sasa.
      </div>
    );
  }

  const { contributors, payments } = props;
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedBadgeFilter, setSelectedBadgeFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hidePhoneNumbers, setHidePhoneNumbers] = useState<boolean>(true);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState<boolean>(false);

  // Calculate payment sums per contributor
  const paymentMap = new Map<string, number>();
  payments.forEach(p => {
    const current = paymentMap.get(p.contributorId) || 0;
    paymentMap.set(p.contributorId, current + p.amount);
  });

  // Calculate top per category
  const categoryMaxMap = new Map<string, { id: string; paid: number }>();
  contributors.forEach(c => {
    const paid = paymentMap.get(c.id) || 0;
    const cat = c.category || 'Other';
    const existing = categoryMaxMap.get(cat);
    if (!existing || paid > existing.paid) {
      if (paid > 0) {
        categoryMaxMap.set(cat, { id: c.id, paid });
      }
    }
  });

  // Process honor data for each contributor
  const honorList: ContributorHonor[] = contributors.map(c => {
    const totalPaid = paymentMap.get(c.id) || 0;
    const pledgedAmount = c.pledgedAmount || 0;
    const percentagePaid = pledgedAmount > 0 
      ? Math.min(100, Math.round((totalPaid / pledgedAmount) * 100))
      : (totalPaid > 0 ? 100 : 0);
    const isFullyPaid = pledgedAmount > 0 && totalPaid >= pledgedAmount;
    const catHero = categoryMaxMap.get(c.category || 'Other');
    const isCategoryHero = Boolean(catHero && catHero.id === c.id && totalPaid > 0);

    const badges: ContributorHonor['badges'] = [];

    // Tier Badges based on paid amount
    if (totalPaid >= 1000000) {
      badges.push({
        type: 'PLATINUM',
        label: 'Platinum Legend 👑',
        icon: '👑',
        color: 'text-cyan-300 border-cyan-500/50',
        bg: 'bg-cyan-950/60 text-cyan-200 border-cyan-800'
      });
    } else if (totalPaid >= 500000) {
      badges.push({
        type: 'GOLD',
        label: 'Gold Champion 🥇',
        icon: '🥇',
        color: 'text-amber-300 border-amber-500/50',
        bg: 'bg-amber-950/60 text-amber-200 border-amber-800'
      });
    } else if (totalPaid >= 200000) {
      badges.push({
        type: 'SILVER',
        label: 'Silver Pillar 🥈',
        icon: '🥈',
        color: 'text-slate-300 border-slate-400/50',
        bg: 'bg-slate-800/80 text-slate-200 border-slate-700'
      });
    } else if (totalPaid >= 50000) {
      badges.push({
        type: 'BRONZE',
        label: 'Bronze Supporter 🥉',
        icon: '🥉',
        color: 'text-orange-300 border-orange-500/50',
        bg: 'bg-orange-950/60 text-orange-200 border-orange-800'
      });
    }

    // Milestone completion badge
    if (isFullyPaid) {
      badges.push({
        type: 'TARGET_MET',
        label: 'Target Completed 🎯',
        icon: '💯',
        color: 'text-emerald-300 border-emerald-500/50',
        bg: 'bg-emerald-950/60 text-emerald-200 border-emerald-800'
      });
    }

    // Category Hero badge
    if (isCategoryHero) {
      badges.push({
        type: 'CATEGORY_HERO',
        label: `Kinara wa ${c.category || 'Jamii'} ⭐`,
        icon: '⭐',
        color: 'text-purple-300 border-purple-500/50',
        bg: 'bg-purple-950/60 text-purple-200 border-purple-800'
      });
    }

    return {
      contributor: c,
      totalPaid,
      pledgedAmount,
      percentagePaid,
      isFullyPaid,
      rank: 0,
      isCategoryHero,
      badges
    };
  });

  // Sort by totalPaid descending, then pledgedAmount descending
  honorList.sort((a, b) => {
    if (b.totalPaid !== a.totalPaid) return b.totalPaid - a.totalPaid;
    return b.pledgedAmount - a.pledgedAmount;
  });

  // Assign global ranks
  honorList.forEach((item, idx) => {
    item.rank = idx + 1;
  });

  // Top 3 for Podium
  const top3 = honorList.slice(0, 3);

  // Overall totals
  const totalEventPaid = honorList.reduce((sum, h) => sum + h.totalPaid, 0);
  const totalEventPledged = honorList.reduce((sum, h) => sum + h.pledgedAmount, 0);
  const completedContributorsCount = honorList.filter(h => h.isFullyPaid).length;
  const vipSupportersCount = honorList.filter(h => h.totalPaid >= 200000).length;

  // Category breakdown metrics
  const categoriesList = ['Family', 'Friends', 'Work', 'Church', 'Community', 'Other'];
  const categoryStats = categoriesList.map(cat => {
    const catMembers = honorList.filter(h => (h.contributor.category || 'Other') === cat);
    const catPaid = catMembers.reduce((sum, m) => sum + m.totalPaid, 0);
    const catPledged = catMembers.reduce((sum, m) => sum + m.pledgedAmount, 0);
    const topMember = catMembers[0];
    return {
      category: cat,
      count: catMembers.length,
      paid: catPaid,
      pledged: catPledged,
      topMember
    };
  }).filter(c => c.count > 0 || c.paid > 0);

  // Filtered honor list for main wall grid
  const filteredHonorList = honorList.filter(item => {
    // Category filter
    if (selectedCategory !== 'ALL' && (item.contributor.category || 'Other') !== selectedCategory) {
      return false;
    }

    // Badge tier filter
    if (selectedBadgeFilter === 'VIP' && item.totalPaid < 200000) return false;
    if (selectedBadgeFilter === 'COMPLETED' && !item.isFullyPaid) return false;
    if (selectedBadgeFilter === 'HERO' && !item.isCategoryHero) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const name = item.contributor.name.toLowerCase();
      const phone = item.contributor.phone.toLowerCase();
      const cat = (item.contributor.category || '').toLowerCase();
      return name.includes(q) || phone.includes(q) || cat.includes(q);
    }

    return true;
  });

  // WhatsApp formatted Honor Roll summary message
  const generateWhatsAppHonorRollText = () => {
    let text = `🏆 *UKUTA WA HESHIMA (WALL OF HONOR)* 🏆\n*${currentEvent.name}*\n\n`;
    text += `📊 *Jumla Zilizokusanywa:* ${formatTZS(totalEventPaid)}\n`;
    text += `👥 *Jumla ya Wachangiaji:* ${contributors.length}\n`;
    text += `🎯 *Waliokamilisha 100%:* ${completedContributorsCount} wachangiaji\n\n`;

    text += `🌟 *TOP 3 VIONGOZI WA MCHANGO (PODIUM):*\n`;
    top3.forEach((item, idx) => {
      const medals = ['🥇 1st Place', '🥈 2nd Place', '🥉 3rd Place'];
      text += `${medals[idx]}: *${item.contributor.name}* (${item.contributor.category || 'Jamii'}) - ${formatTZS(item.totalPaid)}\n`;
    });

    if (categoryStats.length > 0) {
      text += `\n⭐ *VINARA WA KILA KIPENGELE (CATEGORY HEROES):*\n`;
      categoryStats.forEach(cs => {
        if (cs.topMember && cs.topMember.totalPaid > 0) {
          text += `• *${cs.category}*: ${cs.topMember.contributor.name} (${formatTZS(cs.topMember.totalPaid)})\n`;
        }
      });
    }

    text += `\n🙏 Tunawashukuru sana wote wanaozidi kuwezesha tukio hili kufanikiwa. Mungu awabariki sana! ✨❤️`;
    return text;
  };

  const handleCopyWhatsApp = () => {
    const text = generateWhatsAppHonorRollText();
    navigator.clipboard.writeText(text);
    setCopiedWhatsApp(true);
    setTimeout(() => setCopiedWhatsApp(false), 2500);
  };

  const handleShareWhatsApp = () => {
    const text = generateWhatsAppHonorRollText();
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-8 pb-16 text-slate-900 dark:text-white">
      {/* HERO BANNER & OVERALL STATUS */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0B1B2D] via-[#0F243A] to-[#122C44] p-6 sm:p-8 rounded-2xl border border-[#D8AA45]/30 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-[#D8AA45]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D8AA45]/15 border border-[#D8AA45]/30 text-[#D8AA45] text-xs font-semibold uppercase tracking-wider mb-3">
              <Award className="w-4 h-4" /> Wall of Honor & Milestone Badges
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Ukuta wa Heshima ya Wachangiaji 🏆
            </h1>
            <p className="text-sm text-slate-700 dark:text-gray-300 mt-1 max-w-2xl">
              Pongezi na shukrani za pekee kwa vinara na wadau wote wanaofanikisha <span className="text-[#D8AA45] font-semibold">{currentEvent.name}</span>.
            </p>
          </div>

          {/* QUICK ACTION BUTTONS */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleShareWhatsApp}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-slate-900 dark:text-white font-medium text-sm rounded-xl transition shadow-lg shadow-emerald-950/50"
            >
              <Share2 className="w-4 h-4" /> Sambaza WhatsApp
            </button>
            <button
              onClick={handleCopyWhatsApp}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-[#1B365D] hover:bg-[#244575] text-slate-700 dark:text-gray-200 border border-slate-300 dark:border-gray-700 font-medium text-sm rounded-xl transition"
            >
              {copiedWhatsApp ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copiedWhatsApp ? 'Imenakiliwa!' : 'Nakili Text'}
            </button>
            <button
              onClick={() => setHidePhoneNumbers(!hidePhoneNumbers)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-[#1B365D] hover:bg-[#244575] text-slate-700 dark:text-gray-200 border border-slate-300 dark:border-gray-700 font-medium text-sm rounded-xl transition"
              title={hidePhoneNumbers ? "Onyesha namba za simu" : "Ficha namba za simu"}
            >
              {hidePhoneNumbers ? <EyeOff className="w-4 h-4 text-amber-400" /> : <Eye className="w-4 h-4 text-emerald-400" />}
              <span className="hidden sm:inline">{hidePhoneNumbers ? 'Faragha Imewashwa' : 'Faragha Imezimwa'}</span>
            </button>
          </div>
        </div>

        {/* SUMMARY STAT CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-8 pt-6 border-t border-slate-200 dark:border-gray-800/80">
          <div className="bg-[#081321]/60 backdrop-blur-sm p-4 rounded-xl border border-slate-200 dark:border-gray-800/80">
            <div className="flex items-center justify-between text-slate-600 dark:text-gray-400 text-xs font-medium mb-1">
              <span>Jumla Zilizolipwa</span>
              <Trophy className="w-4 h-4 text-[#D8AA45]" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {formatTZS(totalEventPaid)}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-gray-400 mt-0.5">
              kati ya {formatTZS(totalEventPledged)} ahadi
            </p>
          </div>

          <div className="bg-[#081321]/60 backdrop-blur-sm p-4 rounded-xl border border-slate-200 dark:border-gray-800/80">
            <div className="flex items-center justify-between text-slate-600 dark:text-gray-400 text-xs font-medium mb-1">
              <span>Waliokamilisha (100%)</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-emerald-400">
              {completedContributorsCount} <span className="text-xs text-slate-600 dark:text-gray-400 font-normal">/ {contributors.length}</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-gray-400 mt-0.5">
              waliofuta salio lote
            </p>
          </div>

          <div className="bg-[#081321]/60 backdrop-blur-sm p-4 rounded-xl border border-slate-200 dark:border-gray-800/80">
            <div className="flex items-center justify-between text-slate-600 dark:text-gray-400 text-xs font-medium mb-1">
              <span>Wadau wa VIP (≥200k)</span>
              <Crown className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-amber-300">
              {vipSupportersCount} <span className="text-xs text-slate-600 dark:text-gray-400 font-normal">wachangiaji</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-gray-400 mt-0.5">
              Beji za Gold & Silver
            </p>
          </div>

          <div className="bg-[#081321]/60 backdrop-blur-sm p-4 rounded-xl border border-slate-200 dark:border-gray-800/80">
            <div className="flex items-center justify-between text-slate-600 dark:text-gray-400 text-xs font-medium mb-1">
              <span>Vikundi (Categories)</span>
              <Users className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-cyan-300">
              {categoryStats.length} <span className="text-xs text-slate-600 dark:text-gray-400 font-normal">makundi</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-gray-400 mt-0.5">
              Familia, Marafiki, Kazi n.k.
            </p>
          </div>
        </div>
      </div>

      {/* TOP 3 PODIUM STAGE */}
      {top3.length > 0 && (
        <div className="bg-[#0F243A] p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Crown className="w-5 h-5 text-[#D8AA45]" /> Jukwaa la Vinara (Top 3 Podium)
              </h2>
              <p className="text-xs text-slate-600 dark:text-gray-400 mt-0.5">
                Wachangiaji waliotoa kiasi kikubwa zaidi cha mchango uliolipwa.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {/* 1st Place - Gold (Center or Top) */}
            {top3[0] && (
              <div className="relative bg-gradient-to-b from-amber-950/40 to-[#0B1B2D] p-5 rounded-2xl border-2 border-amber-500/70 shadow-xl shadow-amber-950/20 order-1 md:order-2 md:-translate-y-2">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-black px-3 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-widest shadow-md flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5 fill-black" /> 1st Place Gold
                </div>

                <div className="text-center pt-3">
                  <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-300 text-xl font-black shadow-inner">
                    {top3[0].contributor.name.substring(0, 2).toUpperCase()}
                  </div>
                  <h3 className="text-lg font-bold text-amber-200 mt-3 truncate" title={top3[0].contributor.name}>
                    {top3[0].contributor.name}
                  </h3>
                  <div className="inline-block px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs mt-1">
                    {top3[0].contributor.category || 'Jamii'}
                  </div>

                  <div className="mt-4 pt-3 border-t border-amber-500/20">
                    <div className="text-2xl font-black text-amber-300">
                      {formatTZS(top3[0].totalPaid)}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-gray-400 mt-0.5">
                      Ahadi: {formatTZS(top3[0].pledgedAmount)}
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-gray-800 rounded-full h-2 mt-3 overflow-hidden">
                      <div 
                        className="bg-amber-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${top3[0].percentagePaid}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-gray-400 mt-1">
                      <span>Ulipaji: {top3[0].percentagePaid}%</span>
                      <span>{top3[0].isFullyPaid ? '✅ 100% Umekamilika' : '⏳ Bado salio'}</span>
                    </div>

                    {/* Badges list */}
                    <div className="flex flex-wrap justify-center gap-1.5 mt-3">
                      {top3[0].badges.map((b, i) => (
                        <span key={i} className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${b.bg}`}>
                          {b.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2nd Place - Silver */}
            {top3[1] && (
              <div className="relative bg-gradient-to-b from-slate-900/50 to-[#0B1B2D] p-5 rounded-2xl border border-slate-400/50 shadow-lg order-2 md:order-1">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-300 text-slate-950 px-3 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-widest shadow-md flex items-center gap-1">
                  <Medal className="w-3.5 h-3.5" /> 2nd Place Silver
                </div>

                <div className="text-center pt-3">
                  <div className="w-14 h-14 mx-auto rounded-full bg-slate-700/40 border border-slate-300 flex items-center justify-center text-slate-200 text-lg font-bold">
                    {top3[1].contributor.name.substring(0, 2).toUpperCase()}
                  </div>
                  <h3 className="text-base font-bold text-slate-200 mt-3 truncate" title={top3[1].contributor.name}>
                    {top3[1].contributor.name}
                  </h3>
                  <div className="inline-block px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-xs mt-1">
                    {top3[1].contributor.category || 'Jamii'}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-gray-800">
                    <div className="text-xl font-bold text-slate-200">
                      {formatTZS(top3[1].totalPaid)}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-gray-400 mt-0.5">
                      Ahadi: {formatTZS(top3[1].pledgedAmount)}
                    </div>

                    <div className="w-full bg-gray-800 rounded-full h-1.5 mt-3 overflow-hidden">
                      <div 
                        className="bg-slate-300 h-full rounded-full transition-all duration-500"
                        style={{ width: `${top3[1].percentagePaid}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-gray-400 mt-1">
                      <span>{top3[1].percentagePaid}%</span>
                      <span>{top3[1].isFullyPaid ? '✅ Tayari' : '⏳ Anaendelea'}</span>
                    </div>

                    <div className="flex flex-wrap justify-center gap-1 mt-3">
                      {top3[1].badges.map((b, i) => (
                        <span key={i} className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${b.bg}`}>
                          {b.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3rd Place - Bronze */}
            {top3[2] && (
              <div className="relative bg-gradient-to-b from-amber-950/20 to-[#0B1B2D] p-5 rounded-2xl border border-amber-700/40 shadow-lg order-3">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-700 text-slate-900 dark:text-white px-3 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-widest shadow-md flex items-center gap-1">
                  <Medal className="w-3.5 h-3.5" /> 3rd Place Bronze
                </div>

                <div className="text-center pt-3">
                  <div className="w-14 h-14 mx-auto rounded-full bg-amber-900/30 border border-amber-600 flex items-center justify-center text-amber-200 text-lg font-bold">
                    {top3[2].contributor.name.substring(0, 2).toUpperCase()}
                  </div>
                  <h3 className="text-base font-bold text-amber-100 mt-3 truncate" title={top3[2].contributor.name}>
                    {top3[2].contributor.name}
                  </h3>
                  <div className="inline-block px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 text-xs mt-1">
                    {top3[2].contributor.category || 'Jamii'}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-gray-800">
                    <div className="text-xl font-bold text-amber-200">
                      {formatTZS(top3[2].totalPaid)}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-gray-400 mt-0.5">
                      Ahadi: {formatTZS(top3[2].pledgedAmount)}
                    </div>

                    <div className="w-full bg-gray-800 rounded-full h-1.5 mt-3 overflow-hidden">
                      <div 
                        className="bg-amber-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${top3[2].percentagePaid}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-gray-400 mt-1">
                      <span>{top3[2].percentagePaid}%</span>
                      <span>{top3[2].isFullyPaid ? '✅ Tayari' : '⏳ Anaendelea'}</span>
                    </div>

                    <div className="flex flex-wrap justify-center gap-1 mt-3">
                      {top3[2].badges.map((b, i) => (
                        <span key={i} className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${b.bg}`}>
                          {b.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CATEGORY LEADERBOARD HIGHLIGHTS */}
      {categoryStats.length > 0 && (
        <div className="bg-[#0F243A] p-6 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" /> Vinara wa Makundi (Category Heroes)
              </h2>
              <p className="text-xs text-slate-600 dark:text-gray-400">
                Makundi yenye ushindani na mchango mkubwa zaidi kwenye tukio.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {categoryStats.map(cs => (
              <div 
                key={cs.category}
                className="bg-[#081321] p-4 rounded-xl border border-slate-200 dark:border-gray-800/80 hover:border-slate-300 dark:border-gray-700 transition"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D8AA45] bg-[#D8AA45]/10 px-2.5 py-0.5 rounded-md border border-[#D8AA45]/20">
                    {cs.category}
                  </span>
                  <span className="text-xs text-slate-600 dark:text-gray-400 font-medium">
                    {cs.count} wachangiaji
                  </span>
                </div>

                <div className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                  {formatTZS(cs.paid)}
                </div>
                <div className="text-xs text-slate-600 dark:text-gray-400 mb-3">
                  Ahadi: {formatTZS(cs.pledged)}
                </div>

                {cs.topMember ? (
                  <div className="pt-2.5 border-t border-slate-200 dark:border-gray-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-gray-400">Kinara:</span>
                    <span className="font-semibold text-amber-300 truncate max-w-[140px]" title={cs.topMember.contributor.name}>
                      ⭐ {cs.topMember.contributor.name} ({formatTZS(cs.topMember.totalPaid)})
                    </span>
                  </div>
                ) : (
                  <div className="pt-2.5 border-t border-slate-200 dark:border-gray-800/80 text-xs text-gray-500 italic">
                    Bado hakuna malipo
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SEARCH, CATEGORY & BADGE FILTERS */}
      <div className="bg-[#0F243A] p-5 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 dark:text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Tafuta mchangiaji kwa jina au kundi..."
              className="w-full bg-[#081321] border border-slate-200 dark:border-gray-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#D8AA45]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 max-w-full">
              <span className="text-xs text-slate-600 dark:text-gray-400 font-medium mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Kundi:
              </span>
              {['ALL', ...categoriesList].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs px-3 py-1.5 rounded-lg border font-medium whitespace-nowrap transition ${
                    selectedCategory === cat
                      ? 'bg-[#D8AA45] text-black border-[#D8AA45] font-bold'
                      : 'bg-[#081321] text-slate-700 dark:text-gray-300 border-slate-200 dark:border-gray-800 hover:border-slate-300 dark:border-gray-700'
                  }`}
                >
                  {cat === 'ALL' ? 'Yote' : cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Badge Tiers filter pills */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-gray-800/80 overflow-x-auto">
          <span className="text-xs text-slate-600 dark:text-gray-400 font-medium whitespace-nowrap">Aina ya Beji:</span>
          {[
            { id: 'ALL', label: 'Zote' },
            { id: 'VIP', label: '👑 VIP (≥200k)' },
            { id: 'COMPLETED', label: '🎯 Target Met (100%)' },
            { id: 'HERO', label: '⭐ Category Leaders' }
          ].map(b => (
            <button
              key={b.id}
              onClick={() => setSelectedBadgeFilter(b.id)}
              className={`text-xs px-2.5 py-1 rounded-md border whitespace-nowrap transition ${
                selectedBadgeFilter === b.id
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-semibold'
                  : 'bg-[#081321] text-slate-600 dark:text-gray-400 border-slate-200 dark:border-gray-800 hover:text-slate-700 dark:text-gray-200'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {/* FULL WALL OF HONOR GRID */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" /> Orodha ya Wadau na Beji ({filteredHonorList.length})
          </h2>
          <span className="text-xs text-slate-600 dark:text-gray-400">
            Imebangwa kwa kiasi cha mchango uliolipwa
          </span>
        </div>

        {filteredHonorList.length === 0 ? (
          <div className="bg-[#0F243A] p-12 rounded-2xl border border-slate-200 dark:border-gray-800 text-center text-slate-600 dark:text-gray-400">
            Hakuna mchangiaji aliyepatikana kwa vigezo hivi vya utafutaji.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredHonorList.map((item) => (
              <div 
                key={item.contributor.id}
                className="bg-[#0F243A] hover:bg-[#132c47] p-5 rounded-2xl border border-slate-200 dark:border-gray-800/90 hover:border-slate-300 dark:border-gray-700 transition flex flex-col justify-between shadow-sm relative group"
              >
                {/* Top Badge Tag & Rank */}
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                        item.rank === 1 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50' :
                        item.rank === 2 ? 'bg-slate-300/20 text-slate-200 border border-slate-400/50' :
                        item.rank === 3 ? 'bg-amber-700/20 text-amber-400 border border-amber-700/50' :
                        'bg-gray-800 text-slate-700 dark:text-gray-300 border border-slate-300 dark:border-gray-700'
                      }`}>
                        #{item.rank}
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug group-hover:text-[#D8AA45] transition">
                          {item.contributor.name}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-gray-400 mt-0.5">
                          <span className="bg-[#081321] px-2 py-0.5 rounded text-[11px] font-medium border border-slate-200 dark:border-gray-800">
                            {item.contributor.category || 'Jamii'}
                          </span>
                          {!hidePhoneNumbers && (
                            <span className="text-gray-500">{item.contributor.phone}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {item.isFullyPaid && (
                      <span className="text-emerald-400 bg-emerald-950/80 border border-emerald-800 p-1 rounded-full text-xs" title="Amekamilisha 100%">
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                    )}
                  </div>

                  {/* Amounts */}
                  <div className="bg-[#081321] p-3 rounded-xl border border-slate-200 dark:border-gray-800/80 mb-3 space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-600 dark:text-gray-400">Zilizolipwa:</span>
                      <span className="font-bold text-emerald-400 text-sm">
                        {formatTZS(item.totalPaid)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-600 dark:text-gray-400">Ahadi:</span>
                      <span className="font-medium text-slate-700 dark:text-gray-300">
                        {formatTZS(item.pledgedAmount)}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-800 rounded-full h-1.5 mt-2 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          item.percentagePaid >= 100 ? 'bg-emerald-400' :
                          item.percentagePaid >= 50 ? 'bg-[#D8AA45]' : 'bg-amber-600'
                        }`}
                        style={{ width: `${item.percentagePaid}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-600 dark:text-gray-400">
                      <span>Maendeleo: {item.percentagePaid}%</span>
                      <span>Salio: {formatTZS(Math.max(0, item.pledgedAmount - item.totalPaid))}</span>
                    </div>
                  </div>

                  {/* Badges Earned */}
                  {item.badges.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {item.badges.map((badge, idx) => (
                        <span 
                          key={idx}
                          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-lg border ${badge.bg}`}
                        >
                          {badge.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Direct Appreciation Action */}
                <div className="pt-2 border-t border-slate-200 dark:border-gray-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-gray-400 text-[11px]">
                    {item.isFullyPaid ? 'Ahsante kwa ukamilishaji!' : 'Asante kwa ushirikiano'}
                  </span>
                  <a
                    href={`https://wa.me/${item.contributor.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Habari ${item.contributor.name}, Kamati ya ${currentEvent.name} inakushukuru sana kwa mchango wako! Tumepokea TSh ${item.totalPaid.toLocaleString()}. Mungu akubariki sana! 🙏`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium hover:underline text-[11px]"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Shukuru WhatsApp
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MILESTONE BADGE LEGEND FOOTER */}
      <div className="bg-[#081321] p-6 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-3">
        <h3 className="text-sm font-bold text-[#D8AA45] flex items-center gap-2 uppercase tracking-wider">
          <Award className="w-4 h-4" /> Maelezo ya Beji za Mafanikio (Milestone Badges Legend)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs text-slate-700 dark:text-gray-300 pt-1">
          <div className="p-2.5 rounded-xl bg-[#0F243A] border border-cyan-800/50 flex items-start gap-2">
            <span className="text-lg">👑</span>
            <div>
              <div className="font-bold text-cyan-300">Platinum Legend</div>
              <div className="text-[11px] text-slate-600 dark:text-gray-400">Mchango uliolipwa ≥ TSh 1,000,000</div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#0F243A] border border-amber-800/50 flex items-start gap-2">
            <span className="text-lg">🥇</span>
            <div>
              <div className="font-bold text-amber-300">Gold Champion</div>
              <div className="text-[11px] text-slate-600 dark:text-gray-400">Mchango uliolipwa ≥ TSh 500,000</div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#0F243A] border border-slate-700 flex items-start gap-2">
            <span className="text-lg">🥈</span>
            <div>
              <div className="font-bold text-slate-300">Silver Pillar</div>
              <div className="text-[11px] text-slate-600 dark:text-gray-400">Mchango uliolipwa ≥ TSh 200,000</div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#0F243A] border border-orange-800/50 flex items-start gap-2">
            <span className="text-lg">🥉</span>
            <div>
              <div className="font-bold text-orange-300">Bronze Supporter</div>
              <div className="text-[11px] text-slate-600 dark:text-gray-400">Mchango uliolipwa ≥ TSh 50,000</div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#0F243A] border border-emerald-800/50 flex items-start gap-2">
            <span className="text-lg">🎯</span>
            <div>
              <div className="font-bold text-emerald-300">Target Completed 💯</div>
              <div className="text-[11px] text-slate-600 dark:text-gray-400">Amekamilisha 100% ya ahadi yake</div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#0F243A] border border-purple-800/50 flex items-start gap-2">
            <span className="text-lg">⭐</span>
            <div>
              <div className="font-bold text-purple-300">Category Leader</div>
              <div className="text-[11px] text-slate-600 dark:text-gray-400">Mchangiaji kinara kwenye kundi lake</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
