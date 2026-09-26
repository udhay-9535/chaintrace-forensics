import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { SystemHealthMetrics, InvestigationCase, Cluster } from '../types';
import { 
  ShieldAlert, 
  Wallet, 
  Hash, 
  Network, 
  TrendingUp, 
  Briefcase, 
  Blocks, 
  ArrowRight, 
  Activity, 
  Search, 
  AlertCircle,
  Database,
  CheckCircle2,
  GitFork,
  FileText,
  Sparkles,
  Cpu,
  Gauge,
  HardDrive,
  Radio
} from 'lucide-react';
import { RiskBadge } from '../components/common/RiskBadge';
import { PatternRecognitionModule } from '../components/dashboard/PatternRecognitionModule';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar 
} from 'recharts';

export const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SystemHealthMetrics | null>(null);
  const [recentCases, setRecentCases] = useState<InvestigationCase[]>([]);
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [quickInput, setQuickInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [healthData, casesData, clustersData] = await Promise.all([
          api.getHealthMetrics(),
          api.getCases(),
          api.getClusters()
        ]);
        setMetrics(healthData);
        setRecentCases(casesData);
        setClusters(clustersData);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const handleQuickJump = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = quickInput.trim();
    if (!clean) return;

    if (clean.startsWith('bc1') || clean.startsWith('1') || clean.startsWith('3')) {
      navigate(`/investigate/address?q=${encodeURIComponent(clean)}`);
    } else if (/^[a-fA-F0-9]{64}$/.test(clean)) {
      navigate(`/investigate/transaction?q=${encodeURIComponent(clean)}`);
    } else if (/^\d+$/.test(clean)) {
      navigate(`/investigate/block?q=${encodeURIComponent(clean)}`);
    } else {
      navigate(`/forensics/graph?q=${encodeURIComponent(clean)}`);
    }
  };

  // Mock activity data for charts
  const volumeData = [
    { time: '04:00', volumeBTC: 124.5, alerts: 2 },
    { time: '08:00', volumeBTC: 340.2, alerts: 5 },
    { time: '12:00', volumeBTC: 680.9, alerts: 14 },
    { time: '16:00', volumeBTC: 920.4, alerts: 22 },
    { time: '20:00', volumeBTC: 410.8, alerts: 8 },
    { time: '24:00', volumeBTC: 280.1, alerts: 4 }
  ];

  const entityCategoryData = [
    { name: 'Exchanges', count: 42, color: '#06b6d4' },
    { name: 'Mixers / CoinJoin', count: 28, color: '#f43f5e' },
    { name: 'Mining Pools', count: 18, color: '#10b981' },
    { name: 'Ransomware / Sanctioned', count: 14, color: '#e11d48' },
    { name: 'Payment Gateways', count: 12, color: '#3b82f6' }
  ];

  const riskDistributionData = [
    { range: '0-20 (Low)', count: 68, color: '#10b981' },
    { range: '21-40 (Mod)', count: 24, color: '#3b82f6' },
    { range: '41-60 (Elev)', count: 16, color: '#f59e0b' },
    { range: '61-80 (High)', count: 12, color: '#f97316' },
    { range: '81-100 (Crit)', count: 9, color: '#f43f5e' }
  ];

  return (
    <div id="dashboard-page-container" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Enterprise Forensic Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-slate-800 p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-mono text-cyan-400">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>CHAINTRACE DE-ANONYMIZATION ENGINE ACTIVE</span>
          </div>

          <div className="max-w-3xl space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-100">
              Blockchain Forensic Intelligence
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Investigate transaction relationships, discover multi-input address clusters, deconstruct peel chains, analyze fund flows, and build evidence-backed investigations.
            </p>
          </div>

          {/* Direct Quick Jump Form */}
          <form onSubmit={handleQuickJump} className="flex flex-col sm:flex-row gap-3 pt-2 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                id="dashboard-quick-input"
                type="text"
                value={quickInput}
                onChange={e => setQuickInput(e.target.value)}
                placeholder="Enter Bitcoin address, TxID, block height, or entity..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/90 border border-slate-700/80 rounded-xl text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 shadow-inner transition"
              />
            </div>
            <button
              id="dashboard-quick-investigate-btn"
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-cyan-500/20 transition"
            >
              <span>Investigate</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Action Navigation Buttons */}
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              id="dashboard-btn-address"
              onClick={() => navigate('/investigate/address?q=1LazarusHeistVictimDrain99x8a7b6c5d4e')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition"
            >
              <Wallet className="w-3.5 h-3.5 text-cyan-400" />
              <span>Investigate Address</span>
            </button>
            <button
              id="dashboard-btn-transaction"
              onClick={() => navigate('/investigate/transaction?q=e8c3b7a1f9e2d4c6b8a0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition"
            >
              <Hash className="w-3.5 h-3.5 text-purple-400" />
              <span>Investigate Transaction</span>
            </button>
            <button
              id="dashboard-btn-graph"
              onClick={() => navigate('/forensics/graph')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition"
            >
              <GitFork className="w-3.5 h-3.5 text-emerald-400" />
              <span>Explore Graph</span>
            </button>
            <button
              id="dashboard-btn-fund-flow"
              onClick={() => navigate('/forensics/fund-flow')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition"
            >
              <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
              <span>Trace Fund Flow</span>
            </button>
            <button
              id="dashboard-btn-new-case"
              onClick={() => navigate('/cases')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition"
            >
              <Briefcase className="w-3.5 h-3.5 text-amber-400" />
              <span>New Investigation</span>
            </button>
          </div>
        </div>
      </div>

      {/* 15B Omniscale Platform Quick Status Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-purple-950/40 via-slate-900/60 to-cyan-950/40 border border-purple-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center shrink-0">
            <Cpu className="w-5 h-5 text-purple-300" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span>15B+ Distributed Training & Data Lake Engine</span>
              <span className="text-[10px] px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono">
                15.42B Records
              </span>
            </div>
            <p className="text-xs text-slate-400">
              GNN graph models, temporal transformers, and real-time streaming ingestion pipelines.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => navigate('/platform/data-lake')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-cyan-300 transition"
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>Data Lake</span>
          </button>
          <button
            onClick={() => navigate('/platform/models')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-purple-300 transition"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>ML Registry</span>
          </button>
          <button
            onClick={() => navigate('/platform/ai-copilot')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-xs font-mono text-cyan-200 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI Copilot</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Indexed Blocks</span>
            <Blocks className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-slate-100">
            {metrics ? metrics.indexedBlocks.toLocaleString() : '858,920'}
          </div>
          <p className="text-[10px] text-emerald-400 font-mono">Synced to Tip</p>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Transactions</span>
            <Hash className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-bold font-mono text-slate-100">
            {metrics ? metrics.indexedTransactions.toLocaleString() : '14,280'}
          </div>
          <p className="text-[10px] text-slate-500 font-mono">UTXO Graph Indexed</p>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Active Clusters</span>
            <Network className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-slate-100">
            {metrics ? metrics.indexedClusters : '5'}
          </div>
          <p className="text-[10px] text-emerald-400 font-mono">H1 DSU Active</p>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Known Entities</span>
            <ShieldAlert className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-bold font-mono text-slate-100">
            {metrics ? metrics.knownEntities : '7'}
          </div>
          <p className="text-[10px] text-cyan-400 font-mono">H3 Attribution</p>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Active Cases</span>
            <Briefcase className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-slate-100">
            {metrics ? metrics.activeCases : '2'}
          </div>
          <p className="text-[10px] text-amber-400 font-mono">In Progress</p>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Evidence Items</span>
            <FileText className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-xl font-bold font-mono text-slate-100">
            {metrics ? metrics.evidenceItemsCount : '14'}
          </div>
          <p className="text-[10px] text-teal-400 font-mono">SHA-256 Verified</p>
        </div>
      </div>

      {/* Forensic Pattern Recognition & Money Laundering Typologies Module */}
      <PatternRecognitionModule />

      {/* Analytics & Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Ingestion & Transaction Flow Volume */}
        <div className="lg:col-span-2 p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Forensic Transaction Flow & Alerts</h3>
              <p className="text-xs text-slate-400">Bitcoin volume tracked across monitored entity clusters (24h)</p>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
              Live Ingestion Feed
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData}>
                <defs>
                  <linearGradient id="volGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="volumeBTC" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#volGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Entity Category Breakdown */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-4 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-100">Known Entity Intelligence</h3>
            <p className="text-xs text-slate-400">Distribution by categorized entity threat model</p>
          </div>

          <div className="space-y-2.5">
            {entityCategoryData.map(cat => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-slate-300">{cat.name}</span>
                </div>
                <span className="font-mono text-slate-400 font-medium">{cat.count} wallets</span>
              </div>
            ))}
          </div>

          <button
            id="view-all-entities-btn"
            onClick={() => navigate('/data/entities')}
            className="w-full py-2 bg-slate-800 hover:bg-slate-750 text-xs font-semibold text-cyan-300 rounded-lg transition border border-slate-700 flex items-center justify-center gap-1.5"
          >
            <span>View Entity Database</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Featured Forensic Case & Recent Clusters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Investigations Spotlight */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-slate-100">Active Forensic Investigations</h3>
            </div>
            <button
              onClick={() => navigate('/cases')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
            >
              <span>View All Cases</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3">
            {recentCases.map(c => (
              <div
                key={c.id}
                id={`case-card-${c.id}`}
                onClick={() => navigate(`/cases/${c.id}`)}
                className="p-4 bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl cursor-pointer transition space-y-2 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-cyan-400">{c.caseNumber}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {c.status}
                    </span>
                  </div>
                  <RiskBadge score={c.priority === 'Critical' ? 95 : 60} level={c.priority as any} showScore={false} size="sm" />
                </div>

                <h4 className="text-sm font-semibold text-slate-200 group-hover:text-cyan-300 transition">
                  {c.title}
                </h4>

                <p className="text-xs text-slate-400 line-clamp-2">{c.description}</p>

                <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-slate-500 border-t border-slate-800/60">
                  <span>Investigator: {c.investigatorName}</span>
                  <span>{c.evidenceCount} evidence items</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* H1 Clusters Table */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Network className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-100">Discovered H1 Multi-Input Clusters</h3>
            </div>
            <button
              onClick={() => navigate('/forensics/clusters')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
            >
              <span>Explore Clusters</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3">
            {clusters.map(cls => (
              <div
                key={cls.id}
                id={`cluster-item-${cls.id}`}
                onClick={() => navigate(`/forensics/clusters?q=${encodeURIComponent(cls.id)}`)}
                className="p-3.5 bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl cursor-pointer transition flex items-center justify-between group"
              >
                <div className="space-y-1 min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-emerald-400 font-bold">{cls.id}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/50">
                      {cls.addressCount} addresses
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-slate-200 truncate group-hover:text-emerald-300 transition">
                    {cls.label}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Volume: {(cls.totalReceivedSats / 1e8).toFixed(2)} BTC
                  </p>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  <RiskBadge score={cls.riskScore} level={cls.riskLevel} size="sm" />
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
