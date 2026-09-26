import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Wallet, 
  Hash, 
  Blocks, 
  ShieldAlert, 
  Network, 
  GitFork, 
  Clock, 
  TrendingUp, 
  Briefcase, 
  FolderArchive, 
  FileText, 
  Database, 
  Server, 
  Activity, 
  ScrollText, 
  Settings,
  ChevronRight,
  Shield,
  Layers,
  Sparkles,
  Cpu,
  Gauge,
  ShieldCheck,
  Radio,
  HardDrive,
  Fingerprint
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition group ${
      isActive
        ? 'bg-cyan-500/10 text-cyan-300 font-semibold border border-cyan-500/30'
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80'
    }`;

  return (
    <aside
      id="app-global-sidebar"
      className="w-64 bg-slate-950 border-r border-slate-800/80 flex flex-col shrink-0 h-screen sticky top-0 overflow-y-auto select-none"
    >
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800/80 flex items-center gap-3 bg-slate-950/90">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 border border-cyan-400/30">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="text-sm font-bold tracking-wider text-slate-100 uppercase font-mono flex items-center gap-1.5">
            <span>ChainTrace</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">v4.8</span>
          </div>
          <div className="text-[10px] font-mono text-slate-400 tracking-tight">Forensic Intelligence</div>
        </div>
      </div>

      {/* Nav Menu Items */}
      <div className="flex-1 py-4 px-3 space-y-6">
        {/* Main Dashboard */}
        <div>
          <NavLink to="/" end className={linkClass}>
            <LayoutDashboard className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition shrink-0" />
            <span>Dashboard</span>
          </NavLink>
        </div>

        {/* Section: Investigate */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center justify-between">
            <span>Investigate</span>
            <Layers className="w-3 h-3 text-slate-400" />
          </div>
          <NavLink to="/investigate/address" className={linkClass}>
            <Wallet className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Address</span>
          </NavLink>
          <NavLink to="/investigate/transaction" className={linkClass}>
            <Hash className="w-4 h-4 text-purple-400 shrink-0" />
            <span>Transaction</span>
          </NavLink>
          <NavLink to="/investigate/block" className={linkClass}>
            <Blocks className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Block</span>
          </NavLink>
          <NavLink to="/data/entities" className={linkClass}>
            <ShieldAlert className="w-4 h-4 text-blue-400 shrink-0" />
            <span>Entity Intelligence</span>
          </NavLink>
        </div>

        {/* Section: Forensics */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Forensics & Graph
          </div>
          <NavLink to="/forensics/patterns" className={linkClass}>
            <Fingerprint className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Pattern Recognition</span>
          </NavLink>
          <NavLink to="/forensics/clusters" className={linkClass}>
            <Network className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Clusters (H1)</span>
          </NavLink>
          <NavLink to="/forensics/graph" className={linkClass}>
            <GitFork className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Graph Explorer</span>
          </NavLink>
          <NavLink to="/forensics/fund-flow" className={linkClass}>
            <TrendingUp className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>Fund Flow & Taint</span>
          </NavLink>
          <NavLink to="/forensics/timeline" className={linkClass}>
            <Clock className="w-4 h-4 text-teal-400 shrink-0" />
            <span>Forensic Timeline</span>
          </NavLink>
          <NavLink to="/forensics/risk" className={linkClass}>
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Risk Analytics</span>
          </NavLink>
        </div>

        {/* Section: 15B Platform & MLOps */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center justify-between">
            <span>15B Data & AI Platform</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-purple-500/20 text-purple-300 font-mono">15.4B</span>
          </div>
          <NavLink to="/platform/data-lake" className={linkClass}>
            <HardDrive className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Parquet Data Lake</span>
          </NavLink>
          <NavLink to="/platform/models" className={linkClass}>
            <Cpu className="w-4 h-4 text-purple-400 shrink-0" />
            <span>Model Lab (MLOps)</span>
          </NavLink>
          <NavLink to="/platform/benchmarks" className={linkClass}>
            <Gauge className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Benchmark Lab</span>
          </NavLink>
          <NavLink to="/platform/ai-copilot" className={linkClass}>
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Forensic AI Copilot</span>
          </NavLink>
          <NavLink to="/platform/quality-lineage" className={linkClass}>
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
            <span>Quality & Lineage</span>
          </NavLink>
          <NavLink to="/network/live" className={linkClass}>
            <Radio className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Live Network Feed</span>
          </NavLink>
        </div>

        {/* Section: Cases */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Cases & Evidence
          </div>
          <NavLink to="/cases" end className={linkClass}>
            <Briefcase className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Active Cases</span>
          </NavLink>
          <NavLink to="/cases/evidence" className={linkClass}>
            <FolderArchive className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Evidence Vault</span>
          </NavLink>
          <NavLink to="/cases/reports" className={linkClass}>
            <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Forensic Reports</span>
          </NavLink>
        </div>

        {/* Section: Data */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Data Sources
          </div>
          <NavLink to="/data/blockchain" className={linkClass}>
            <Database className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Blockchain Data</span>
          </NavLink>
          <NavLink to="/data/sources" className={linkClass}>
            <Server className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Data Sources</span>
          </NavLink>
        </div>

        {/* Section: System */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            System & Audit
          </div>
          <NavLink to="/system/health" className={linkClass}>
            <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>System Health</span>
          </NavLink>
          <NavLink to="/system/audit-logs" className={linkClass}>
            <ScrollText className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Audit Logs</span>
          </NavLink>
          <NavLink to="/system/settings" className={linkClass}>
            <Settings className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Settings</span>
          </NavLink>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950 text-[10px] text-slate-400 font-mono flex items-center justify-between">
        <span>Bitcoin Mainnet (BTC)</span>
        <span className="text-emerald-400 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          Synchronized
        </span>
      </div>
    </aside>
  );
};
