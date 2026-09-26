import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { InvestigationCase, CasePriority, CaseStatus } from '../types';
import { 
  Briefcase, 
  Plus, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  FolderArchive, 
  FileText,
  User,
  ArrowRight,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { RiskBadge } from '../components/common/RiskBadge';
import { useAuth } from '../context/AuthContext';
import { useCase } from '../context/CaseContext';

export const CasesPage: React.FC = () => {
  const { activeCases, refreshCases, showToast } = useCase();
  const { user, canEdit } = useAuth();
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showNewCaseModal, setShowNewCaseModal] = useState<boolean>(false);
  const [newCaseTitle, setNewCaseTitle] = useState<string>('');
  const [newCaseDesc, setNewCaseDesc] = useState<string>('');
  const [newCasePriority, setNewCasePriority] = useState<CasePriority>('High');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaseTitle.trim()) return;

    setIsSubmitting(true);
    try {
      const created = await api.createCase({
        title: newCaseTitle,
        description: newCaseDesc,
        priority: newCasePriority,
        status: 'Open',
        investigatorId: user?.id || 'usr_admin_01',
        investigatorName: user?.name || 'Special Agent Udhay',
        targetAddresses: [],
        targetTxids: [],
        targetClusters: [],
        targetEntities: []
      });

      showToast(`Case ${created.caseNumber} created successfully`, 'success');
      await refreshCases();
      setShowNewCaseModal(false);
      setNewCaseTitle('');
      setNewCaseDesc('');
      navigate(`/cases/${created.id}`);
    } catch (err: any) {
      showToast(err.message || 'Failed to create case', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredCases = activeCases.filter(c => {
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    const matchesSearch = !searchQuery || 
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div id="cases-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 bg-amber-950/70 px-2 py-0.5 rounded border border-amber-800">
              CASE MANAGEMENT & CHAIN OF CUSTODY
            </span>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
              FEDERATED EVIDENCE VAULT
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">Forensic Investigation Cases</h1>
          <p className="text-xs text-slate-400">
            Collaborative case dossiers, evidence integrity records, and court-admissible forensic reporting.
          </p>
        </div>

        {canEdit && (
          <button
            id="open-create-case-modal-btn"
            onClick={() => setShowNewCaseModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-xl transition shadow-lg shadow-cyan-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Case</span>
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {['ALL', 'Open', 'In Progress', 'Under Review', 'Closed'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            id="case-search-filter"
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search case number or title..."
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Cases Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredCases.map(c => (
          <div
            key={c.id}
            id={`case-card-${c.id}`}
            onClick={() => navigate(`/cases/${c.id}`)}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 shadow-xl cursor-pointer transition space-y-4 flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/60 inline-block mb-1">
                    {c.caseNumber}
                  </span>
                  <h3 className="text-base font-bold text-slate-100 group-hover:text-cyan-300 transition">
                    {c.title}
                  </h3>
                </div>
                <RiskBadge score={c.priority === 'Critical' ? 95 : 60} level={c.priority as any} showScore={false} size="sm" />
              </div>

              <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                {c.description}
              </p>

              {/* Target artifacts stats */}
              <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] font-mono">
                <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/80 text-center">
                  <span className="text-slate-500 block text-[10px]">ADDRESSES</span>
                  <span className="text-slate-200 font-bold">{c.targetAddresses.length}</span>
                </div>
                <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/80 text-center">
                  <span className="text-slate-500 block text-[10px]">TXS</span>
                  <span className="text-slate-200 font-bold">{c.targetTxids.length}</span>
                </div>
                <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/80 text-center">
                  <span className="text-slate-500 block text-[10px]">EVIDENCE</span>
                  <span className="text-emerald-400 font-bold">{c.evidenceCount} items</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>Lead: {c.investigatorName}</span>
              <span className="text-cyan-400 flex items-center gap-1 group-hover:translate-x-0.5 transition">
                <span>Open Dossier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* New Case Modal */}
      {showNewCaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-100">Initialize New Investigation</h3>
                  <p className="text-xs text-slate-400">Create target dossier and establish chain of custody</p>
                </div>
              </div>
              <button
                onClick={() => setShowNewCaseModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Investigation Title
                </label>
                <input
                  type="text"
                  value={newCaseTitle}
                  onChange={e => setNewCaseTitle(e.target.value)}
                  placeholder="e.g., Operation DarkPool - Mixer Taint Investigation"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Case Scope & Background
                </label>
                <textarea
                  rows={3}
                  value={newCaseDesc}
                  onChange={e => setNewCaseDesc(e.target.value)}
                  placeholder="Describe initial genesis incident, suspected threat actor, and investigative objectives..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Priority Level</label>
                <select
                  value={newCasePriority}
                  onChange={e => setNewCasePriority(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="Critical">Critical (Immediate Sanctions / Threat)</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowNewCaseModal(false)}
                  className="px-4 py-2 bg-slate-800 text-xs font-medium text-slate-300 rounded-lg hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-lg transition"
                >
                  {isSubmitting ? 'Creating Case...' : 'Initialize Dossier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
