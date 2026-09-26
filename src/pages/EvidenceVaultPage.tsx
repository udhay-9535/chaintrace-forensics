import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { CaseEvidenceItem } from '../types';
import { FolderArchive, Search, Lock, ExternalLink, Download, FileText, Wallet, Hash, Network } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const EvidenceVaultPage: React.FC = () => {
  const [evidenceItems, setEvidenceItems] = useState<CaseEvidenceItem[]>([]);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadEvidence = async () => {
      setIsLoading(true);
      try {
        const cases = await api.getCases();
        const allEv: CaseEvidenceItem[] = [];
        for (const c of cases) {
          const detail = await api.getCase(c.id);
          allEv.push(...detail.evidence);
        }
        setEvidenceItems(allEv);
      } catch (err) {
        console.error('Failed to load evidence items:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadEvidence();
  }, []);

  const filtered = evidenceItems.filter(e => {
    const matchesType = filterType === 'ALL' || e.type === filterType;
    const matchesSearch = !searchQuery ||
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.dataReference.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div id="evidence-vault-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800">
            FEDERAL EVIDENCE STANDARD (FRE 902)
          </span>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
            CRYPTOGRAPHIC CHAIN OF CUSTODY
          </span>
        </div>
        <h1 className="text-2xl font-bold text-slate-100">Federated Evidence Vault</h1>
        <p className="text-xs text-slate-400">
          Immutable repository of pinned target addresses, transactions, clusters, and graph snapshots with SHA-256 integrity verification.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {['ALL', 'address', 'transaction', 'cluster', 'entity', 'graph_snapshot'].map(t => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase transition ${
                filterType === t
                  ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search evidence reference or title..."
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Evidence Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-100">Archived Evidence Items ({filtered.length})</h3>
          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" />
            Integrity Sealed
          </span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {filtered.map(ev => (
            <div key={ev.id} className="p-4 hover:bg-slate-850/50 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                    {ev.type}
                  </span>
                  <h4 className="text-xs font-bold text-slate-200">{ev.title}</h4>
                </div>

                <p className="text-xs text-slate-400">{ev.description}</p>

                <div className="font-mono text-[11px] text-slate-400 flex items-center gap-2">
                  <span className="text-slate-300">Reference:</span>
                  <span className="text-cyan-400 break-all">{ev.dataReference}</span>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 font-mono text-right">
                <div>
                  <span className="text-[10px] text-slate-500 block">
                    {new Date(ev.collectedAt).toLocaleDateString()}
                  </span>
                  <span className="text-[10px] text-emerald-400 block truncate max-w-[120px]">
                    SHA: {ev.sha256Hash?.substring(0, 10)}...
                  </span>
                </div>

                <button
                  onClick={() => {
                    if (ev.type === 'address') navigate(`/investigate/address?q=${encodeURIComponent(ev.dataReference)}`);
                    else if (ev.type === 'transaction') navigate(`/investigate/transaction?q=${encodeURIComponent(ev.dataReference)}`);
                    else if (ev.type === 'cluster') navigate(`/forensics/clusters?q=${encodeURIComponent(ev.dataReference)}`);
                  }}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
