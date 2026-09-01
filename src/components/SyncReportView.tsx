import React, { useState, useMemo } from 'react';
import { Contributor, Payment, EventModel, Tenant } from '../types';
import { formatTZS } from '../utils';
import {
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  ShieldAlert,
  HandCoins,
  Receipt,
  Wrench,
  Check,
  Building2,
  Calendar,
  Layers,
  ArrowUpDown
} from 'lucide-react';

interface SyncReportViewProps {
  contributors: Contributor[];
  payments: Payment[];
  events: EventModel[];
  tenants?: Tenant[];
  onUpdateContributor?: (id: string, updates: Partial<Contributor>, eventId?: string) => Promise<void>;
  onUpdatePayment?: (id: string, updates: Partial<Payment>, eventId?: string) => Promise<void>;
}

export type DiscrepancyType = 'ALL' | 'STATUS_MISMATCH' | 'OVERPAID' | 'ORPHANED_PAYMENT' | 'ZERO_PLEDGE' | 'CLEAN';

interface DiscrepancyItem {
  id: string;
  type: 'CONTRIBUTOR_ISSUE' | 'ORPHANED_PAYMENT';
  contributorId?: string;
  contributorName: string;
  contributorPhone?: string;
  eventId: string;
  eventName: string;
  tenantId?: string;
  tenantName?: string;
  pledgedAmount: number;
  totalPaid: number;
  difference: number;
  issueTypes: ('STATUS_MISMATCH' | 'OVERPAID' | 'ORPHANED_PAYMENT' | 'ZERO_PLEDGE')[];
  suggestedStatus?: string;
  paymentId?: string;
  paymentAmount?: number;
  paymentDate?: string;
}

export const SyncReportView: React.FC<SyncReportViewProps> = ({
  contributors = [],
  payments = [],
  events = [],
  tenants = [],
  onUpdateContributor,
  onUpdatePayment
}) => {
  const [filterType, setFilterType] = useState<DiscrepancyType>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEventId, setSelectedEventId] = useState<string>('ALL');
  const [isFixingAll, setIsFixingAll] = useState(false);
  const [fixSuccessMessage, setFixSuccessMessage] = useState<string | null>(null);

  // Helper maps for fast lookup
  const eventsMap = useMemo(() => {
    const map = new Map<string, EventModel>();
    for (const e of events) {
      map.set(e.id, e);
    }
    return map;
  }, [events]);

  const tenantsMap = useMemo(() => {
    const map = new Map<string, Tenant>();
    for (const t of tenants) {
      map.set(t.id, t);
    }
    return map;
  }, [tenants]);

  const contributorMap = useMemo(() => {
    const map = new Map<string, Contributor>();
    for (const c of contributors) {
      map.set(c.id, c);
    }
    return map;
  }, [contributors]);

  // Aggregate payments by contributor ID
  const paymentsByContributor = useMemo(() => {
    const map = new Map<string, { total: number; payments: Payment[] }>();
    for (const p of payments) {
      if (p.contributorId) {
        const existing = map.get(p.contributorId) || { total: 0, payments: [] };
        existing.total += Number(p.amount) || 0;
        existing.payments.push(p);
        map.set(p.contributorId, existing);
      }
    }
    return map;
  }, [payments]);

  // Detect discrepancies across contributors and payments
  const { discrepancyItems, summary } = useMemo(() => {
    const items: DiscrepancyItem[] = [];
    let statusMismatchCount = 0;
    let overpaidCount = 0;
    let zeroPledgeCount = 0;
    let orphanedCount = 0;
    let totalPledgedSum = 0;
    let totalPaidSum = 0;

    // 1. Audit Contributors
    for (const c of contributors) {
      const pledged = Number(c.pledgedAmount) || 0;
      totalPledgedSum += pledged;

      const pInfo = paymentsByContributor.get(c.id) || { total: 0, payments: [] };
      const totalPaid = pInfo.total;
      totalPaidSum += totalPaid;

      const diff = totalPaid - pledged;
      const issues: ('STATUS_MISMATCH' | 'OVERPAID' | 'ZERO_PLEDGE')[] = [];

      // Check overpaid
      if (totalPaid > pledged && pledged > 0) {
        issues.push('OVERPAID');
        overpaidCount++;
      }

      // Check zero pledge with payments
      if (pledged === 0 && totalPaid > 0) {
        issues.push('ZERO_PLEDGE');
        zeroPledgeCount++;
      }

      // Determine expected status
      let suggestedStatus = 'NOT_PAID';
      if (totalPaid >= pledged && pledged > 0) {
        suggestedStatus = 'PAID';
      } else if (totalPaid > 0) {
        suggestedStatus = 'PARTIAL';
      }

      // Check status mismatch (if notes or explicit indicator exists or comparison)
      // If contributor is overpaid or unpaid status differs from calculated
      if (issues.length > 0) {
        issues.push('STATUS_MISMATCH');
        statusMismatchCount++;
      }

      if (issues.length > 0) {
        const evt = eventsMap.get(c.eventId);
        const tenant = evt ? tenantsMap.get(evt.tenantId) : undefined;

        items.push({
          id: `contrib-issue-${c.id}`,
          type: 'CONTRIBUTOR_ISSUE',
          contributorId: c.id,
          contributorName: c.name,
          contributorPhone: c.phone,
          eventId: c.eventId,
          eventName: evt ? evt.name : 'Unknown Event',
          tenantId: c.tenantId,
          tenantName: tenant ? tenant.name : undefined,
          pledgedAmount: pledged,
          totalPaid,
          difference: diff,
          issueTypes: Array.from(new Set(issues)),
          suggestedStatus
        });
      }
    }

    // 2. Audit Orphaned Payments (Payments with no matching contributor)
    for (const p of payments) {
      if (!p.contributorId || !contributorMap.has(p.contributorId)) {
        orphanedCount++;
        const evt = eventsMap.get(p.eventId);
        const tenant = evt ? tenantsMap.get(evt.tenantId) : undefined;

        items.push({
          id: `orphan-pay-${p.id}`,
          type: 'ORPHANED_PAYMENT',
          paymentId: p.id,
          contributorName: p.contributorName || 'Haifahamiki (Orphaned)',
          eventId: p.eventId,
          eventName: evt ? evt.name : 'Unknown Event',
          tenantId: p.tenantId,
          tenantName: tenant ? tenant.name : undefined,
          pledgedAmount: 0,
          totalPaid: Number(p.amount) || 0,
          paymentAmount: Number(p.amount) || 0,
          paymentDate: p.date,
          difference: Number(p.amount) || 0,
          issueTypes: ['ORPHANED_PAYMENT']
        });
      }
    }

    return {
      discrepancyItems: items,
      summary: {
        totalContributorsAudited: contributors.length,
        totalPaymentsAudited: payments.length,
        totalIssues: items.length,
        statusMismatchCount,
        overpaidCount,
        zeroPledgeCount,
        orphanedCount,
        totalPledgedSum,
        totalPaidSum,
        netDifference: totalPaidSum - totalPledgedSum
      }
    };
  }, [contributors, payments, paymentsByContributor, contributorMap, eventsMap, tenantsMap]);

  // Filtered items based on tab & search
  const filteredItems = useMemo(() => {
    return discrepancyItems.filter(item => {
      // Event filter
      if (selectedEventId !== 'ALL' && item.eventId !== selectedEventId) {
        return false;
      }

      // Type filter
      if (filterType !== 'ALL') {
        if (filterType === 'STATUS_MISMATCH' && !item.issueTypes.includes('STATUS_MISMATCH')) return false;
        if (filterType === 'OVERPAID' && !item.issueTypes.includes('OVERPAID')) return false;
        if (filterType === 'ORPHANED_PAYMENT' && !item.issueTypes.includes('ORPHANED_PAYMENT')) return false;
        if (filterType === 'ZERO_PLEDGE' && !item.issueTypes.includes('ZERO_PLEDGE')) return false;
      }

      // Search filter
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchName = item.contributorName.toLowerCase().includes(query);
        const matchEvent = item.eventName.toLowerCase().includes(query);
        const matchTenant = item.tenantName ? item.tenantName.toLowerCase().includes(query) : false;
        if (!matchName && !matchEvent && !matchTenant) return false;
      }

      return true;
    });
  }, [discrepancyItems, filterType, searchTerm, selectedEventId]);

  // Handler: Sync contributor pledged amount to actual total paid
  const handleSyncPledgeToPaid = async (item: DiscrepancyItem) => {
    if (!item.contributorId || !onUpdateContributor) return;
    try {
      await onUpdateContributor(
        item.contributorId,
        { pledgedAmount: item.totalPaid },
        item.eventId
      );
      setFixSuccessMessage(`Imeratibishwa: Ahadi ya ${item.contributorName} imesasishwa kuwa TZS ${item.totalPaid.toLocaleString()}`);
      setTimeout(() => setFixSuccessMessage(null), 4000);
    } catch (err: any) {
      alert("Hitilafu wakati wa kusasisha: " + (err.message || String(err)));
    }
  };

  // Handler: Auto Fix All Overpaid Pledges
  const handleAutoFixAllPledges = async () => {
    if (!onUpdateContributor) return;
    setIsFixingAll(true);
    let count = 0;
    try {
      const overpaidItems = discrepancyItems.filter(i => i.type === 'CONTRIBUTOR_ISSUE' && i.issueTypes.includes('OVERPAID'));
      for (const item of overpaidItems) {
        if (item.contributorId) {
          await onUpdateContributor(
            item.contributorId,
            { pledgedAmount: item.totalPaid },
            item.eventId
          );
          count++;
        }
      }
      setFixSuccessMessage(`Mafanikio! Ahadi ${count} zimeoanishwa kikamilifu na miamala ya malipo.`);
      setTimeout(() => setFixSuccessMessage(null), 5000);
    } catch (err: any) {
      alert("Hitilafu: " + (err.message || String(err)));
    } finally {
      setIsFixingAll(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-[#07111F] via-[#0B1B2D] to-[#07111F] border border-gray-800 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-[#D8AA45]/20 text-[#D8AA45] border border-[#D8AA45]/30 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#D8AA45]" /> Database Reconciliation
              </span>
              <span className="text-gray-400 text-xs font-medium">Audit & Integrity Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
              Sync & Financial Audit Report
            </h1>
            <p className="text-gray-400 text-xs sm:text-sm mt-1">
              Kagua na urekebishe mianya ya kifedha kati ya ahadi za wachangiaji (Contributors Collection) na miamala halisi ya malipo (Payments Collection).
            </p>
          </div>

          {onUpdateContributor && summary.overpaidCount > 0 && (
            <button
              onClick={handleAutoFixAllPledges}
              disabled={isFixingAll}
              className="bg-[#F58220] hover:bg-[#F58220]/90 text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg transition self-start md:self-auto shrink-0"
            >
              <Wrench className={`w-4 h-4 ${isFixingAll ? 'animate-spin' : ''}`} />
              {isFixingAll ? 'Inasawazisha Zote...' : `Sanikisha Ahadi Zote (${summary.overpaidCount})`}
            </button>
          )}
        </div>
      </div>

      {/* Success Banner */}
      {fixSuccessMessage && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>{fixSuccessMessage}</span>
          </div>
          <button onClick={() => setFixSuccessMessage(null)} className="text-gray-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0B1B2D]/90 border border-gray-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Jumla ya Ahadi (Pledged)</span>
            <HandCoins className="w-5 h-5 text-[#F58220]" />
          </div>
          <div className="text-2xl font-extrabold text-white">{formatTZS(summary.totalPledgedSum)}</div>
          <div className="text-xs text-gray-400 mt-1">
            Audited from {summary.totalContributorsAudited} contributors
          </div>
        </div>

        <div className="bg-[#0B1B2D]/90 border border-gray-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Jumla iliyolipwa (Actual Paid)</span>
            <Receipt className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">{formatTZS(summary.totalPaidSum)}</div>
          <div className="text-xs text-emerald-400 mt-1 font-medium">
            From {summary.totalPaymentsAudited} recorded payments
          </div>
        </div>

        <div className="bg-[#0B1B2D]/90 border border-gray-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Hitilafu Zilizobainika</span>
            <AlertTriangle className="w-5 h-5 text-[#FF9A3D]" />
          </div>
          <div className="text-2xl font-extrabold text-rose-400">{summary.totalIssues}</div>
          <div className="text-xs text-gray-400 mt-1">
            {summary.overpaidCount} Overpaid • {summary.orphanedCount} Orphaned
          </div>
        </div>

        <div className="bg-[#0B1B2D]/90 border border-gray-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Hali ya Mfumo</span>
            <ShieldAlert className="w-5 h-5 text-[#D8AA45]" />
          </div>
          <div className="text-2xl font-extrabold text-white">
            {summary.totalIssues === 0 ? '100% Synced' : `${summary.totalIssues} Pending`}
          </div>
          <div className="text-xs text-gray-400 mt-1 font-medium">
            {summary.totalIssues === 0 ? 'Hakuna tofauti ya miamala' : 'Hitaji hatua ya Admin kuweka sawa'}
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-[#0B1B2D]/80 border border-gray-800 rounded-2xl p-4 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tafuta mchangiaji, tukio au tenant..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#07111F] border border-gray-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#F58220]"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-bold text-gray-400 shrink-0 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-[#F58220]" /> Aina ya Hitilafu:
          </span>
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              filterType === 'ALL' ? 'bg-[#F58220] text-white shadow' : 'bg-gray-800/80 text-gray-400 hover:text-white'
            }`}
          >
            Zote ({summary.totalIssues})
          </button>
          <button
            onClick={() => setFilterType('OVERPAID')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              filterType === 'OVERPAID' ? 'bg-amber-500 text-black shadow' : 'bg-gray-800/80 text-gray-400 hover:text-white'
            }`}
          >
            Overpaid ({summary.overpaidCount})
          </button>
          <button
            onClick={() => setFilterType('ORPHANED_PAYMENT')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              filterType === 'ORPHANED_PAYMENT' ? 'bg-rose-500 text-white shadow' : 'bg-gray-800/80 text-gray-400 hover:text-white'
            }`}
          >
            Orphaned ({summary.orphanedCount})
          </button>
          <button
            onClick={() => setFilterType('ZERO_PLEDGE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              filterType === 'ZERO_PLEDGE' ? 'bg-blue-500 text-white shadow' : 'bg-gray-800/80 text-gray-400 hover:text-white'
            }`}
          >
            Zero Pledge ({summary.zeroPledgeCount})
          </button>
        </div>
      </div>

      {/* Discrepancies Detailed Audit Table */}
      <div className="bg-[#0B1B2D]/80 border border-gray-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#F58220]" /> Mchanganuo wa Tofauti za Kifedha (Discrepancy Audit)
          </h2>
          <span className="text-xs text-gray-400 font-mono">Inaonyesha {filteredItems.length} kati ya {summary.totalIssues}</span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-gray-800 rounded-xl">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2 opacity-80" />
            <p className="text-sm font-bold text-white">Hakuna hitilafu iliyopatikana!</p>
            <p className="text-xs text-gray-400 mt-1">Kila miamala katika mfumo inaenda sambamba na ahadi za mchangiaji.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Mchangiaji / Tukio</th>
                  <th className="py-3 px-3">Tenant Workspace</th>
                  <th className="py-3 px-3">Ahadi (Pledged)</th>
                  <th className="py-3 px-3">Malipo Halisi (Paid)</th>
                  <th className="py-3 px-3">Tofauti (Difference)</th>
                  <th className="py-3 px-3">Aina ya Tofauti</th>
                  <th className="py-3 px-3 text-right">Hatua ya Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {filteredItems.map(item => (
                  <tr key={item.id} className="hover:bg-gray-800/30 transition">
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-white">{item.contributorName}</p>
                      <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3 text-[#D8AA45]" /> {item.eventName}
                      </p>
                    </td>

                    <td className="py-3.5 px-3 text-gray-300">
                      <span className="flex items-center gap-1 font-medium">
                        <Building2 className="w-3 h-3 text-[#F58220]" />
                        {item.tenantName || 'Standard Workspace'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 font-mono font-bold text-gray-200">
                      {formatTZS(item.pledgedAmount)}
                    </td>

                    <td className="py-3.5 px-3 font-mono font-bold text-emerald-400">
                      {formatTZS(item.totalPaid)}
                    </td>

                    <td className="py-3.5 px-3 font-mono font-bold">
                      {item.difference > 0 ? (
                        <span className="text-amber-400">+{formatTZS(item.difference)}</span>
                      ) : item.difference < 0 ? (
                        <span className="text-rose-400">{formatTZS(item.difference)}</span>
                      ) : (
                        <span className="text-gray-400">TZS 0</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="flex flex-wrap gap-1">
                        {item.issueTypes.includes('OVERPAID') && (
                          <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
                            OVERPAID (+{formatTZS(item.difference)})
                          </span>
                        )}
                        {item.issueTypes.includes('ORPHANED_PAYMENT') && (
                          <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
                            ORPHANED PAYMENT
                          </span>
                        )}
                        {item.issueTypes.includes('ZERO_PLEDGE') && (
                          <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
                            ZERO PLEDGE RECORDED
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      {item.type === 'CONTRIBUTOR_ISSUE' && onUpdateContributor && (
                        <button
                          onClick={() => handleSyncPledgeToPaid(item)}
                          className="bg-[#F58220] hover:bg-[#F58220]/90 text-white px-3 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center gap-1.5 ml-auto shadow"
                          title="Rekebisha kiasi cha ahadi ili kilingane na malipo halisi yaliyopokelewa"
                        >
                          <Wrench className="w-3.5 h-3.5" /> Sanikisha Ahadi
                        </button>
                      )}
                      {item.type === 'ORPHANED_PAYMENT' && (
                        <span className="text-[11px] text-gray-400 italic">Miamala bila Mchangiaji</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
