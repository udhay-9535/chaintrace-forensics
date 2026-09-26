import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { DataSourceStatus } from '../types';
import { Server, Activity, CheckCircle2, AlertTriangle, RefreshCw, Zap } from 'lucide-react';
import { useCase } from '../context/CaseContext';

export const DataSourcesPage: React.FC = () => {
  const [sources, setSources] = useState<DataSourceStatus[]>([]);
  const [testingId, setTestingId] = useState<string | null>(null);
  const { showToast } = useCase();

  const loadSources = async () => {
    try {
      const data = await api.getDataSources();
      setSources(data);
    } catch (err) {
      console.error('Failed to load data sources:', err);
    }
  };

  useEffect(() => {
    loadSources();
  }, []);

  const handleTest = async (id: string) => {
    setTestingId(id);
    try {
      const res = await api.testDataSource(id);
      showToast(`${res.dataSource.name}: Latency ${res.latencyMs}ms (${res.connected ? 'Connected' : 'Offline'})`, res.connected ? 'success' : 'error');
      await loadSources();
    } catch (err: any) {
      showToast(err.message || 'Test connection failed', 'error');
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div id="data-sources-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800">
            HYBRID RESILIENT INGESTION TIER
          </span>
        </div>
        <h1 className="text-2xl font-bold text-slate-100">Data Sources & Blockchain RPC Connectors</h1>
        <p className="text-xs text-slate-400">
          Multi-tier fallback architecture routing queries through Blockstream, Mempool.space, and local deterministic cache.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {sources.map(src => (
          <div
            key={src.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-mono font-bold text-emerald-400 uppercase">{src.status}</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">{src.latencyMs}ms</span>
              </div>

              <h3 className="text-base font-bold text-slate-100">{src.name}</h3>
              <p className="text-xs font-mono text-cyan-400 break-all">{src.url}</p>

              <div className="space-y-1 text-xs text-slate-400 font-mono pt-2 border-t border-slate-800">
                <div>Type: <span className="text-slate-200">{src.type}</span></div>
                <div>Last Sync: <span className="text-slate-200">{new Date(src.lastSyncTimestamp).toLocaleTimeString()}</span></div>
              </div>
            </div>

            <button
              onClick={() => handleTest(src.id)}
              disabled={testingId === src.id}
              className="w-full py-2 bg-slate-800 hover:bg-slate-750 text-xs font-semibold text-cyan-300 rounded-xl border border-slate-700 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{testingId === src.id ? 'Pinging RPC...' : 'Test Connection'}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
