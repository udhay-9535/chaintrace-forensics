import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Cluster } from '../types';
import { 
  Network, 
  Search, 
  Play, 
  ExternalLink, 
  Briefcase, 
  Layers, 
  CheckCircle2, 
  AlertTriangle,
  GitFork,
  ArrowRight,
  ShieldAlert,
  Loader2
} from 'lucide-react';
import { RiskBadge } from '../components/common/RiskBadge';
import { AddToCaseModal } from '../components/common/AddToCaseModal';

export const ClusterExplorer: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const clusterParam = searchParams.get('q') || '';
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [selectedCluster, setSelectedCluster] = useState<Cluster | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>(clusterParam);
  const [isRunningClustering, setIsRunningClustering] = useState<boolean>(false);
  const [showAddToCase, setShowAddToCase] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  const loadClusters = async () => {
    setIsLoading(true);
    try {
      const data = await api.getClusters();
      setClusters(data);
      if (clusterParam) {
        const found = data.find(c => c.id === clusterParam || c.addresses.includes(clusterParam));
        if (found) setSelectedCluster(found);
      } else if (data.length > 0) {
        setSelectedCluster(data[0]);
      }
    } catch (err) {
      console.error('Failed to load clusters:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadClusters();
  }, [clusterParam]);

  const handleRunClustering = async () => {
    setIsRunningClustering(true);
    try {
      const res = await api.runClustering();
      setClusters(res.clusters);
      if (res.clusters.length > 0) setSelectedCluster(res.clusters[0]);
    } catch (err) {
      console.error('Clustering run failed:', err);
    } finally {
      setIsRunningClustering(false);
    }
  };

  return (
    <div id="cluster-explorer-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 bg-emerald-950/70 px-2 py-0.5 rounded border border-emerald-800">
              H1 DISJOINT-SET (UNION-FIND) ENGINE
            </span>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
              PATH COMPRESSION ACTIVE
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">Discovered Address Clusters (H1)</h1>
          <p className="text-xs text-slate-400">
            De-anonymizing multi-input co-spending behaviors to group disparate Bitcoin public keys under unified wallet controllers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="run-clustering-btn"
            onClick={handleRunClustering}
            disabled={isRunningClustering}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl transition shadow-lg shadow-emerald-500/20 disabled:opacity-50"
          >
            {isRunningClustering ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Running DSU Graph Merge...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Recompute H1 Clusters</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main 2-Column Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Cluster Selector List */}
        <div className="space-y-3">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
            Active Cluster Repositories ({clusters.length})
          </h3>

          <div className="space-y-3">
            {clusters.map(cls => (
              <div
                key={cls.id}
                id={`cluster-card-${cls.id}`}
                onClick={() => {
                  setSelectedCluster(cls);
                  setSearchParams({ q: cls.id });
                }}
                className={`p-4 rounded-xl border cursor-pointer transition space-y-2 ${
                  selectedCluster?.id === cls.id
                    ? 'bg-slate-900 border-emerald-500/50 shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-emerald-400">{cls.id}</span>
                    <span className="text-[10px] px-2 py-0.2 rounded bg-slate-800 text-slate-300 font-mono">
                      {cls.addressCount} addresses
                    </span>
                  </div>
                  <RiskBadge score={cls.riskScore} level={cls.riskLevel} size="sm" />
                </div>

                <h4 className="text-sm font-semibold text-slate-200">{cls.label}</h4>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1 border-t border-slate-800/60">
                  <span>Balance: {(cls.balanceSats / 1e8).toFixed(4)} BTC</span>
                  <span className="text-emerald-400">{(cls.totalReceivedSats / 1e8).toFixed(2)} BTC Inflow</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 2 Cols: Selected Cluster Deep Inspection */}
        {selectedCluster && (
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-emerald-400 font-bold">{selectedCluster.id}</span>
                    {selectedCluster.entityName && (
                      <span className="text-xs font-semibold text-cyan-300 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                        ATTRIBUTED: {selectedCluster.entityName}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-slate-100">{selectedCluster.label}</h2>
                  <p className="text-xs text-slate-400">{selectedCluster.description}</p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => navigate(`/forensics/graph?q=${selectedCluster.id}`)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-xl transition shadow"
                  >
                    <GitFork className="w-4 h-4" />
                    <span>View in Graph</span>
                  </button>

                  <button
                    onClick={() => setShowAddToCase(true)}
                    className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition"
                    title="Pin Cluster to Case"
                  >
                    <Briefcase className="w-4 h-4 text-amber-400" />
                  </button>
                </div>
              </div>

              {/* Cluster Counters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-800">
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  <span className="text-[10px] font-mono text-slate-500 block">TOTAL VOLUME</span>
                  <p className="text-base font-bold font-mono text-emerald-400">
                    {(selectedCluster.totalReceivedSats / 1e8).toFixed(4)} BTC
                  </p>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  <span className="text-[10px] font-mono text-slate-500 block">CLUSTER BALANCE</span>
                  <p className="text-base font-bold font-mono text-slate-100">
                    {(selectedCluster.balanceSats / 1e8).toFixed(4)} BTC
                  </p>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  <span className="text-[10px] font-mono text-slate-500 block">CO-SPENT KEYS</span>
                  <p className="text-base font-bold font-mono text-cyan-400">
                    {selectedCluster.addressCount} Addresses
                  </p>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  <span className="text-[10px] font-mono text-slate-500 block">RISK PROFILE</span>
                  <div className="mt-0.5">
                    <RiskBadge score={selectedCluster.riskScore} level={selectedCluster.riskLevel} size="sm" />
                  </div>
                </div>
              </div>
            </div>

            {/* Member Addresses Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-slate-100">
                    Co-Spent Public Keys ({selectedCluster.addresses.length})
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-400">Unified Under Common Control</span>
              </div>

              <div className="divide-y divide-slate-800/60">
                {selectedCluster.addresses.map((addr, idx) => (
                  <div
                    key={idx}
                    className="p-4 hover:bg-slate-850/50 transition flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-500">#{idx + 1}</span>
                        <button
                          onClick={() => navigate(`/investigate/address?q=${encodeURIComponent(addr)}`)}
                          className="text-xs font-mono text-cyan-400 hover:underline hover:text-cyan-300 break-all text-left"
                        >
                          {addr}
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => navigate(`/investigate/address?q=${encodeURIComponent(addr)}`)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition shrink-0"
                      title="Inspect Address"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {selectedCluster && (
        <AddToCaseModal
          isOpen={showAddToCase}
          onClose={() => setShowAddToCase(false)}
          targetType="cluster"
          targetValue={selectedCluster.id}
          targetTitle={selectedCluster.label}
        />
      )}
    </div>
  );
};
