import React, { useState } from 'react';
import { Tenant, EventModel } from '../types';
import { Building2, Search, ShieldAlert, CheckCircle, RefreshCw, Eye } from 'lucide-react';

interface SuperAdminTenantsViewProps {
  tenants: Tenant[];
  events: EventModel[];
  onToggleTenantStatus: (tenantId: string) => void;
  onSelectTenant: (tenantId: string) => void;
}

export const SuperAdminTenantsView: React.FC<SuperAdminTenantsViewProps> = ({
  tenants,
  events,
  onToggleTenantStatus,
  onSelectTenant,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTenants = (tenants || []).filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-[#F58220]" /> Tenant Management
          </h1>
          <p className="text-gray-400 text-xs sm:text-sm mt-1">
            Manage organization workspaces, accounts, and subscription statuses across the platform.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Tafuta tenant au mmiliki..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full sm:w-72 bg-[#0B1B2D] border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#F58220]"
          />
        </div>
      </div>

      <div className="bg-[#0B1B2D]/80 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 uppercase tracking-wider text-[10px] bg-[#07111F]/50">
                <th className="py-3.5 px-4">Tenant Workspace</th>
                <th className="py-3.5 px-4">Owner Contact</th>
                <th className="py-3.5 px-4">Events Count</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Created Date</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60">
              {filteredTenants.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500">
                    Hakuna tenants zilizopatikana.
                  </td>
                </tr>
              ) : (
                (filteredTenants || []).map(tenant => {
                  const count = (events || []).filter(e => e.tenantId === tenant.id).length;
                  return (
                    <tr key={tenant.id} className="hover:bg-gray-800/30 transition">
                      <td className="py-4 px-4 font-bold text-white">
                        {tenant.name}
                        <span className="block text-[10px] text-gray-400 font-mono">ID: {tenant.id}</span>
                      </td>
                      <td className="py-4 px-4 text-gray-300">
                        {tenant.ownerName}
                        <span className="block text-[10px] text-gray-400">{tenant.phone} • {tenant.email}</span>
                      </td>
                      <td className="py-4 px-4 text-gray-300 font-bold">{count} Events</td>
                      <td className="py-4 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          tenant.status === 'ACTIVE' 
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}>
                          {tenant.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-400 font-mono">{tenant.createdAt}</td>
                      <td className="py-4 px-4 text-right space-x-2">
                        <button
                          onClick={() => onSelectTenant(tenant.id)}
                          className="bg-[#07111F] hover:bg-gray-800 text-gray-200 border border-gray-700 px-3 py-1.5 rounded-xl font-bold text-[11px] transition inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#F58220]" /> View
                        </button>
                        <button
                          onClick={() => onToggleTenantStatus(tenant.id)}
                          className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition inline-flex items-center gap-1 ${
                            tenant.status === 'ACTIVE'
                              ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30'
                              : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {tenant.status === 'ACTIVE' ? <ShieldAlert className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                          {tenant.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
