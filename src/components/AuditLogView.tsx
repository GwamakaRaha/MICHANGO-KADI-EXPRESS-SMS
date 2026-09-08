import React from 'react';
import { AuditLog, EventModel } from '../types';
import { History, ShieldCheck } from 'lucide-react';

interface AuditLogViewProps {
  auditLogs: AuditLog[];
  currentEvent: EventModel;
}

export const AuditLogView: React.FC<AuditLogViewProps> = ({ auditLogs, currentEvent }) => {
  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Kumbukumbu za Vitendo (Audit Log)</h1>
        <p className="text-xs text-slate-600 dark:text-gray-400 mt-1">Ufuatiliaji wa kila mabadiliko ya fedha na taarifa kwa {currentEvent?.name || 'Tukio'}.</p>
      </div>

      <div className="bg-white dark:bg-[#0B1B2D] border border-slate-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
        {auditLogs.length === 0 ? (
          <p className="text-xs text-gray-500 italic py-6 text-center">Hakuna kumbukumbu zilizowekwa bado.</p>
        ) : (
          (auditLogs || []).map(log => (
            <div key={log.id} className="bg-slate-50 dark:bg-[#07111F] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#F58220]/10 text-[#F58220] flex items-center justify-center">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-[#F58220]/20 text-[#F58220] text-[10px] font-bold rounded">
                      {log.action}
                    </span>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">{log.userName}</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-gray-300 mt-1">{log.details}</p>
                </div>
              </div>
              <span className="text-[11px] text-slate-600 dark:text-gray-400">{log.timestamp}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
