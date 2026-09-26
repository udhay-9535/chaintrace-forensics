import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AuditLog } from '../types';
import { ScrollText, Search, Shield, Lock } from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadLogs = async () => {
      setIsLoading(true);
      try {
        const data = await api.getAuditLogs();
        setLogs(data);
      } catch (err) {
        console.error('Failed to load audit logs:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadLogs();
  }, []);

  const filteredLogs = logs.filter(l =>
    !searchQuery ||
    l.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.targetType.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.targetId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div id="audit-logs-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800">
              TAMPER-EVIDENT FORENSIC LOG
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">Investigator Audit Trail & Activity Logs</h1>
          <p className="text-xs text-slate-400">
            Immutable log of all user logins, address lookups, cluster computations, and evidence modifications.
          </p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-100">System Audit Trail ({filteredLogs.length})</h3>
          <span className="text-xs font-mono text-slate-400">Chronological Order</span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {filteredLogs.map(l => (
            <div key={l.id} className="p-4 hover:bg-slate-850/50 transition flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs font-mono">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-cyan-400 font-bold">{l.userName}</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-slate-300">{l.action}</span>
                  <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 text-[10px]">
                    {l.targetType}
                  </span>
                </div>
                <div className="text-slate-500 text-[11px] truncate max-w-xl">
                  Target: {l.targetId}
                </div>
              </div>

              <div className="text-right text-slate-500 shrink-0">
                <div>{new Date(l.timestamp).toLocaleString()}</div>
                <div className="text-[10px] text-slate-600">IP: {l.ipAddress}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
