import React, { useState } from 'react';
import { EventModel, Tenant, Contributor, Payment } from '../types';
import { formatTZS } from '../utils';
import { Calendar, Search, Building2, Eye, ShieldCheck, Filter, Trash2, Edit3, CheckCircle, AlertCircle, Plus } from 'lucide-react';

interface SuperAdminEventsViewProps {
  events: EventModel[];
  tenants: Tenant[];
  contributors: Contributor[];
  payments: Payment[];
  onSelectEvent: (eventId: string, tenantId: string) => void;
  onUpdateEventStatus: (eventId: string, status: 'ACTIVE' | 'COMPLETED' | 'DRAFT' | 'ARCHIVED') => void;
  onUpdateEvent: (updated: EventModel) => void;
  onDeleteEvent?: (eventId: string) => void;
  onOpenCreateEvent?: () => void;
}

export const SuperAdminEventsView: React.FC<SuperAdminEventsViewProps> = ({
  events = [],
  tenants = [],
  contributors = [],
  payments = [],
  onSelectEvent,
  onUpdateEventStatus,
  onUpdateEvent,
  onDeleteEvent,
  onOpenCreateEvent,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [editingEvent, setEditingEvent] = useState<EventModel | null>(null);

  const getTenantName = (tenantId: string) => {
    const t = tenants.find(item => item.id === tenantId);
    return t ? t.name : 'Unknown Tenant';
  };

  const getTenantOwner = (tenantId: string) => {
    const t = tenants.find(item => item.id === tenantId);
    return t ? `${t.ownerName} (${t.phone})` : '-';
  };

  const filteredEvents = events.filter(evt => {
    const matchesSearch =
      evt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.eventType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getTenantName(evt.tenantId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (evt.location && evt.location.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || evt.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalTargetAll = events.reduce((sum, e) => sum + (Number(e.targetAmount) || 0), 0);
  const activeCount = events.filter(e => e.status === 'ACTIVE').length;
  const completedCount = events.filter(e => e.status === 'COMPLETED').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#F58220]/20 text-[#F58220] border border-[#F58220]/30 text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Super Admin Operations
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-[#D8AA45]" /> All Platform Events ({events.length})
          </h1>
          <p className="text-gray-400 text-xs sm:text-sm mt-1">
            Global view and management of every fundraiser, wedding, send-off, and community event across all accounts.
          </p>
        </div>

        {onOpenCreateEvent && (
          <button
            onClick={onOpenCreateEvent}
            className="bg-[#F58220] hover:bg-[#F58220]/90 text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition shadow-lg self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Create Platform Event
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0B1B2D]/90 border border-gray-800 rounded-2xl p-5 shadow-md">
          <span className="text-gray-400 text-xs font-bold uppercase tracking-wider block mb-1">Total Platform Events</span>
          <span className="text-2xl font-extrabold text-white">{events.length}</span>
          <span className="text-xs text-emerald-400 block mt-1 font-medium">{activeCount} Currently Active • {completedCount} Completed</span>
        </div>

        <div className="bg-[#0B1B2D]/90 border border-gray-800 rounded-2xl p-5 shadow-md">
          <span className="text-gray-400 text-xs font-bold uppercase tracking-wider block mb-1">Total Target Budget</span>
          <span className="text-2xl font-extrabold text-[#D8AA45]">{formatTZS(totalTargetAll)}</span>
          <span className="text-xs text-gray-400 block mt-1 font-medium">Aggregated target across all registered events</span>
        </div>

        <div className="bg-[#0B1B2D]/90 border border-gray-800 rounded-2xl p-5 shadow-md">
          <span className="text-gray-400 text-xs font-bold uppercase tracking-wider block mb-1">Tenants Operating</span>
          <span className="text-2xl font-extrabold text-emerald-400">{tenants.length} Workspaces</span>
          <span className="text-xs text-gray-400 block mt-1 font-medium">Isolated multi-tenant workspaces</span>
        </div>
      </div>

      {/* Controls & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#0B1B2D]/80 p-4 border border-gray-800 rounded-2xl">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Tafuta kwa jina la tukio, aina, au tenant..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-[#07111F] border border-gray-700 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#F58220]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-gray-400 hidden sm:block" />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto bg-[#07111F] border border-gray-700 text-gray-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-[#F58220]"
          >
            <option value="ALL">Hali Zote (All Statuses)</option>
            <option value="ACTIVE">ACTIVE (Zinazoendelea)</option>
            <option value="COMPLETED">COMPLETED (Zilizokamilika)</option>
            <option value="DRAFT">DRAFT (Rasimu)</option>
            <option value="ARCHIVED">ARCHIVED (Kumbukumbu)</option>
          </select>
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-[#0B1B2D]/90 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 uppercase tracking-wider text-[10px] bg-[#07111F]/60">
                <th className="py-3.5 px-4">Tukio (Event Name)</th>
                <th className="py-3.5 px-4">Tenant / Owner</th>
                <th className="py-3.5 px-4">Aina & Tarehe</th>
                <th className="py-3.5 px-4">Lengo (Target)</th>
                <th className="py-3.5 px-4">Hali</th>
                <th className="py-3.5 px-4 text-right">Hatua (Actions)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500">
                    Hakuna matukio yaliyopatikana kwa utafutaji huu.
                  </td>
                </tr>
              ) : (
                filteredEvents.map(evt => {
                  const tName = getTenantName(evt.tenantId);
                  const tOwner = getTenantOwner(evt.tenantId);
                  
                  // Compute financials for this event
                  const evtContributors = contributors.filter(c => c.eventId === evt.id || c.tenantId === evt.tenantId);
                  const evtPayments = payments.filter(p => p.eventId === evt.id || p.tenantId === evt.tenantId);
                  const pledged = evtContributors.reduce((sum, c) => sum + (Number(c.pledgedAmount) || 0), 0);
                  const collected = evtPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

                  return (
                    <tr key={evt.id} className="hover:bg-gray-800/40 transition">
                      <td className="py-4 px-4">
                        <p className="font-bold text-white text-sm">{evt.name}</p>
                        <p className="text-[11px] text-gray-400 mt-0.5">{evt.location || 'Dar es Salaam'}</p>
                        <span className="text-[10px] text-gray-500 font-mono">ID: {evt.id}</span>
                      </td>

                      <td className="py-4 px-4">
                        <span className="font-semibold text-[#F58220] block">{tName}</span>
                        <span className="text-[11px] text-gray-400 block">{tOwner}</span>
                        <span className="text-[10px] text-gray-500 font-mono">Tenant: {evt.tenantId}</span>
                      </td>

                      <td className="py-4 px-4 text-gray-300">
                        <span className="bg-[#07111F] px-2 py-0.5 rounded text-[10px] font-bold text-amber-400 border border-gray-800 block w-fit mb-1">
                          {evt.eventType}
                        </span>
                        <span className="text-[11px] text-gray-300">{evt.date}</span>
                      </td>

                      <td className="py-4 px-4">
                        <span className="font-bold text-white block">{formatTZS(evt.targetAmount)}</span>
                        <span className="text-[10px] text-emerald-400 block">Zilizokusanywa: {formatTZS(collected)}</span>
                        <span className="text-[10px] text-gray-400 block">Ahadi: {formatTZS(pledged)}</span>
                      </td>

                      <td className="py-4 px-4">
                        <select
                          value={evt.status}
                          onChange={e => onUpdateEventStatus(evt.id, e.target.value as any)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border focus:outline-none cursor-pointer ${
                            evt.status === 'ACTIVE'
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                              : evt.status === 'COMPLETED'
                              ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                              : 'bg-gray-700/50 text-gray-300 border-gray-600'
                          }`}
                        >
                          <option value="ACTIVE" className="bg-[#0B1B2D]">ACTIVE</option>
                          <option value="COMPLETED" className="bg-[#0B1B2D]">COMPLETED</option>
                          <option value="DRAFT" className="bg-[#0B1B2D]">DRAFT</option>
                          <option value="ARCHIVED" className="bg-[#0B1B2D]">ARCHIVED</option>
                        </select>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onSelectEvent(evt.id, evt.tenantId)}
                            className="bg-[#F58220] hover:bg-[#F58220]/90 text-white px-3 py-1.5 rounded-xl font-bold text-[11px] transition shadow-md flex items-center gap-1"
                            title="Ingia na Simamia Tukio Hili"
                          >
                            <Eye className="w-3.5 h-3.5" /> Simamia Tukio
                          </button>

                          <button
                            onClick={() => setEditingEvent(evt)}
                            className="p-1.5 text-gray-400 hover:text-white bg-[#07111F] border border-gray-700 rounded-lg transition"
                            title="Hariri Taarifa"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {onDeleteEvent && (
                            <button
                              onClick={() => {
                                if (confirm(`Una uhakika unataka kufuta tukio "${evt.name}" kama Super Admin?`)) {
                                  onDeleteEvent(evt.id);
                                }
                              }}
                              className="p-1.5 text-rose-400 hover:text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-lg transition"
                              title="Futa Tukio"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Super Admin Edit Event Modal */}
      {editingEvent && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0B1B2D] border border-gray-700 rounded-2xl max-w-md w-full p-6 text-white shadow-2xl">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-[#F58220]" /> Edit Event (Super Admin)
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Jina la Tukio</label>
                <input
                  type="text"
                  value={editingEvent.name}
                  onChange={e => setEditingEvent({ ...editingEvent, name: e.target.value })}
                  className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F58220]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Aina ya Tukio</label>
                  <input
                    type="text"
                    value={editingEvent.eventType}
                    onChange={e => setEditingEvent({ ...editingEvent, eventType: e.target.value })}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Lengo (Target TZS)</label>
                  <input
                    type="number"
                    value={editingEvent.targetAmount}
                    onChange={e => setEditingEvent({ ...editingEvent, targetAmount: Number(e.target.value) })}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Tarehe ya Tukio</label>
                  <input
                    type="date"
                    value={editingEvent.date}
                    onChange={e => setEditingEvent({ ...editingEvent, date: e.target.value })}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Mahali (Location)</label>
                  <input
                    type="text"
                    value={editingEvent.location}
                    onChange={e => setEditingEvent({ ...editingEvent, location: e.target.value })}
                    className="w-full bg-[#07111F] border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F58220]"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setEditingEvent(null)}
                className="px-4 py-2 bg-gray-800 text-gray-300 rounded-xl hover:bg-gray-700 transition"
              >
                Ghairi
              </button>
              <button
                onClick={() => {
                  onUpdateEvent(editingEvent);
                  setEditingEvent(null);
                }}
                className="px-4 py-2 bg-[#F58220] text-white rounded-xl font-bold hover:bg-[#F58220]/90 transition"
              >
                Hifadhi Mabadiliko
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
