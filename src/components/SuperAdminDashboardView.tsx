import React from 'react';
import { Tenant, EventModel, Contributor, Payment, SmsCampaign, AuditLog } from '../types';
import { formatTZS } from '../utils';
import { Building2, Calendar, Users, HandCoins, Receipt, MessageSquare, ShieldCheck, Activity, AlertTriangle, TrendingUp } from 'lucide-react';

interface SuperAdminDashboardViewProps {
  tenants: Tenant[];
  events: EventModel[];
  contributors: Contributor[];
  payments: Payment[];
  smsCampaigns: SmsCampaign[];
  auditLogs: AuditLog[];
  onSelectTenant: (tenantId: string) => void;
}

export const SuperAdminDashboardView: React.FC<SuperAdminDashboardViewProps> = ({
  tenants,
  events,
  contributors,
  payments,
  smsCampaigns,
  auditLogs,
  onSelectTenant,
}) => {
  const totalPledged = contributors.reduce((sum, c) => sum + c.pledgedAmount, 0);
  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalOutstanding = Math.max(0, totalPledged - totalCollected);
  const activeTenants = (tenants || []).filter(t => t.status === 'ACTIVE').length;
  const activeEvents = (events || []).filter(e => e.status === 'ACTIVE').length;
  const totalSmsSent = smsCampaigns.reduce((sum, s) => sum + s.sentCount, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#07111F] via-[#0B1B2D] to-[#07111F] border border-gray-800 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-[#F58220]/20 text-[#F58220] border border-[#F58220]/30 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                Platform Administration
              </span>
              <span className="text-gray-400 text-xs font-medium">Kadi Express Mchango Super Admin</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Global Platform Command Center
            </h1>
            <p className="text-gray-400 text-xs sm:text-sm mt-1">
              Real-time monitoring across all active tenants, events, contributions, and platform security.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-[#07111F]/80 border border-gray-800 px-4 py-2.5 rounded-xl text-right">
              <span className="text-[10px] text-gray-400 block font-bold uppercase">System Status</span>
              <span className="text-emerald-400 font-bold text-xs flex items-center gap-1.5 justify-end">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Fully Operational
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Global Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0B1B2D]/90 border border-gray-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-gray-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Tenants / Workspaces</span>
            <Building2 className="w-5 h-5 text-[#F58220]" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">{tenants.length}</div>
          <div className="text-xs text-emerald-400 mt-2 font-medium flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> {activeTenants} Active Tenants
          </div>
        </div>

        <div className="bg-[#0B1B2D]/90 border border-gray-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-gray-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Total Events</span>
            <Calendar className="w-5 h-5 text-[#D8AA45]" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">{events.length}</div>
          <div className="text-xs text-gray-400 mt-2 font-medium">
            {activeEvents} Active • {events.length - activeEvents} Completed/Draft
          </div>
        </div>

        <div className="bg-[#0B1B2D]/90 border border-gray-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-gray-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Total Collections</span>
            <Receipt className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">{formatTZS(totalCollected)}</div>
          <div className="text-xs text-emerald-400 mt-2 font-medium">
            Target Pledged: {formatTZS(totalPledged)}
          </div>
        </div>

        <div className="bg-[#0B1B2D]/90 border border-gray-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-gray-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Global SMS Volume</span>
            <MessageSquare className="w-5 h-5 text-[#FF9A3D]" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">{totalSmsSent}</div>
          <div className="text-xs text-gray-400 mt-2 font-medium">
            Across {smsCampaigns.length} Campaigns sent
          </div>
        </div>
      </div>

      {/* Tenants Summary & Quick Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#0B1B2D]/80 border border-gray-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#F58220]" /> Platform Tenants / Workspaces
            </h2>
            <span className="text-xs text-gray-400 font-medium">{tenants.length} Registered</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Tenant Name</th>
                  <th className="py-3 px-3">Owner / Contact</th>
                  <th className="py-3 px-3">Events</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {(tenants || []).map(tenant => {
                  const tenantEvents = (events || []).filter(e => e.tenantId === tenant.id);
                  return (
                    <tr key={tenant.id} className="hover:bg-gray-800/30 transition">
                      <td className="py-3.5 px-3 font-semibold text-white">
                        {tenant.name}
                        <span className="block text-[10px] text-gray-400 font-mono">ID: {tenant.id}</span>
                      </td>
                      <td className="py-3.5 px-3 text-gray-300">
                        {tenant.ownerName}
                        <span className="block text-[10px] text-gray-400">{tenant.phone}</span>
                      </td>
                      <td className="py-3.5 px-3 text-gray-300 font-bold">{tenantEvents.length}</td>
                      <td className="py-3.5 px-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          tenant.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}>
                          {tenant.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <button
                          onClick={() => onSelectTenant(tenant.id)}
                          className="bg-[#F58220] hover:bg-[#F58220]/90 text-white px-3 py-1.5 rounded-xl font-bold text-[11px] transition shadow-md"
                        >
                          Inspect Tenant
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Audit & System Activity */}
        <div className="bg-[#0B1B2D]/80 border border-gray-800 rounded-2xl p-6 shadow-xl flex flex-col">
          <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-[#D8AA45]" /> System Audit History
          </h2>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[380px] pr-1">
            {(auditLogs || []).slice(0, 6).map(log => (
              <div key={log.id} className="bg-[#07111F] border border-gray-800/80 rounded-xl p-3">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-bold text-[#F58220]">{log.action}</span>
                  <span className="text-gray-500 font-mono text-[10px]">{log.timestamp}</span>
                </div>
                <p className="text-xs text-gray-300 leading-snug">{log.details}</p>
                <div className="text-[10px] text-gray-500 mt-1 flex items-center gap-1">
                  <span>By: {log.userName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
