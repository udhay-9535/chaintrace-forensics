import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Search, 
  Shield, 
  Activity, 
  HelpCircle, 
  Briefcase, 
  ChevronDown, 
  UserCheck,
  Server,
  Zap
} from 'lucide-react';
import { HeuristicExplainModal } from './HeuristicExplainModal';
import { UserRole } from '../../types';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  onOpenSearch: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSearch }) => {
  const { user, role, loginAs } = useAuth();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showMethodologyModal, setShowMethodologyModal] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <header
        id="app-global-header"
        className="h-14 bg-slate-950/90 border-b border-slate-800/80 px-4 md:px-6 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md"
      >
        {/* Left: Global Search & Breadcrumb Jump */}
        <div className="flex items-center gap-4 flex-1 max-w-xl">
          <button
            id="header-global-search-trigger"
            onClick={onOpenSearch}
            className="flex items-center gap-3 w-full max-w-md px-3.5 py-1.5 bg-slate-900/90 hover:bg-slate-850 border border-slate-700/80 hover:border-cyan-500/50 rounded-lg text-xs text-slate-400 hover:text-slate-200 transition shadow-inner group"
          >
            <Search className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition" />
            <span className="flex-1 text-left">Search address, txid, block, entity, case...</span>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-800 border border-slate-700 rounded">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right: Live Connection Pulse, Methodology Guide, Role Switcher */}
        <div className="flex items-center gap-3">
          {/* Active Blockchain Provider Status */}
          <div
            id="provider-status-indicator"
            className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-slate-300"
            title="Blockstream Mainnet & Local Ingestion Cache Active"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-slate-400">FEED:</span>
            <span className="text-emerald-400 font-semibold">LIVE DUAL HYBRID</span>
          </div>

          {/* Methodology / Heuristics Button */}
          <button
            id="methodology-modal-trigger-btn"
            onClick={() => setShowMethodologyModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 transition"
            title="View Forensic Heuristics & Methodology Disclaimers"
          >
            <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Methodology</span>
          </button>

          {/* New Case Button */}
          <button
            id="header-new-case-btn"
            onClick={() => navigate('/cases')}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-xs font-semibold text-cyan-300 transition"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>New Case</span>
          </button>

          {/* Role & Profile Switcher Dropdown */}
          <div className="relative">
            <button
              id="user-profile-menu-btn"
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 transition"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center text-xs font-bold text-white shadow">
                {user?.name.charAt(0) || 'U'}
              </div>
              <div className="text-left hidden md:block">
                <div className="text-xs font-medium text-slate-200 leading-tight truncate max-w-[130px]">
                  {user?.name}
                </div>
                <div className="text-[10px] font-mono text-cyan-400 leading-none">
                  {role.toUpperCase()}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Role Switcher Menu */}
            {showRoleMenu && (
              <div
                id="user-role-dropdown-menu"
                className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2"
              >
                <div className="px-4 py-2 border-b border-slate-800">
                  <p className="text-xs font-semibold text-slate-200">{user?.name}</p>
                  <p className="text-[11px] font-mono text-slate-400 truncate">{user?.email}</p>
                  <p className="text-[10px] text-cyan-400 mt-0.5">{user?.agency}</p>
                </div>

                <div className="px-3 py-2">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 px-1">
                    Switch Active Role
                  </p>
                  {(['Admin', 'Analyst', 'Viewer'] as UserRole[]).map(r => (
                    <button
                      key={r}
                      id={`switch-role-${r.toLowerCase()}-btn`}
                      onClick={() => {
                        loginAs(r);
                        setShowRoleMenu(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition ${
                        role === r
                          ? 'bg-cyan-500/10 text-cyan-300 font-semibold border border-cyan-500/20'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        <span>{r}</span>
                      </div>
                      {role === r && <span className="text-[10px] text-cyan-400 font-mono">ACTIVE</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <HeuristicExplainModal
        isOpen={showMethodologyModal}
        onClose={() => setShowMethodologyModal(false)}
      />
    </>
  );
};
