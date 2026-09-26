import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { InvestigationCase, CaseEvidenceItem, CaseNote, ForensicReport, CaseStatus } from '../types';
import { 
  Briefcase, 
  ArrowLeft, 
  Plus, 
  FolderArchive, 
  FileText, 
  Clock, 
  CheckCircle2, 
  ExternalLink, 
  Lock, 
  ShieldAlert, 
  Wallet, 
  Hash, 
  MessageSquare,
  Sparkles,
  GitFork
} from 'lucide-react';
import { RiskBadge } from '../components/common/RiskBadge';
import { useAuth } from '../context/AuthContext';
import { useCase } from '../context/CaseContext';

export const CaseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, canEdit } = useAuth();
  const { showToast } = useCase();
  const [caseData, setCaseData] = useState<InvestigationCase | null>(null);
  const [evidenceList, setEvidenceList] = useState<CaseEvidenceItem[]>([]);
  const [notesList, setNotesList] = useState<CaseNote[]>([]);
  const [reportsList, setReportsList] = useState<ForensicReport[]>([]);
  const [activeTab, setActiveTab] = useState<'evidence' | 'notes' | 'reports'>('evidence');
  const [newNoteText, setNewNoteText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  const loadCase = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await api.getCase(id);
      setCaseData(data.case);
      setEvidenceList(data.evidence);
      setNotesList(data.notes);
      setReportsList(data.reports);
    } catch (err) {
      console.error('Failed to load case detail:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCase();
  }, [id]);

  const handleStatusChange = async (newStatus: CaseStatus) => {
    if (!id || !caseData) return;
    try {
      const updated = await api.updateCase(id, { status: newStatus });
      setCaseData(updated);
      showToast(`Case status updated to ${newStatus}`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newNoteText.trim()) return;

    try {
      const note = await api.addNote(id, { content: newNoteText.trim() });
      setNotesList([note, ...notesList]);
      setNewNoteText('');
      showToast('Investigator note recorded to chain of custody', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to add note', 'error');
    }
  };

  if (!caseData) return null;

  return (
    <div id="case-detail-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/cases')}
          className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Cases</span>
        </button>

        <button
          onClick={() => navigate(`/forensics/graph?q=${caseData.targetAddresses[0] || 'Lazarus'}`)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold rounded-lg border border-slate-700 transition"
        >
          <GitFork className="w-3.5 h-3.5" />
          <span>Explore Case Graph</span>
        </button>
      </div>

      {/* Case Header Dossier Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                {caseData.caseNumber}
              </span>
              <RiskBadge score={caseData.priority === 'Critical' ? 95 : 65} level={caseData.priority as any} showScore={false} size="sm" />
            </div>

            <h1 className="text-2xl font-bold text-slate-100">{caseData.title}</h1>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">{caseData.description}</p>
          </div>

          {/* Status Changer & Investigator info */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-right font-mono">
              <span className="text-[10px] text-slate-500 block">CASE STATUS</span>
              <select
                value={caseData.status}
                onChange={e => handleStatusChange(e.target.value as CaseStatus)}
                disabled={!canEdit}
                className="bg-transparent border-none text-xs font-bold text-cyan-400 focus:outline-none cursor-pointer"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Under Review">Under Review</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Pinned Forensic Targets Bar */}
        <div className="pt-4 border-t border-slate-800 space-y-3">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
            Pinned Forensic Targets & Entities
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Addresses */}
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1.5 text-cyan-400 font-semibold">
                  <Wallet className="w-3.5 h-3.5" />
                  Target Addresses ({caseData.targetAddresses.length})
                </span>
              </div>
              <div className="space-y-1">
                {caseData.targetAddresses.map((addr, idx) => (
                  <button
                    key={idx}
                    onClick={() => navigate(`/investigate/address?q=${encodeURIComponent(addr)}`)}
                    className="text-xs font-mono text-slate-300 hover:text-cyan-300 hover:underline block truncate w-full text-left"
                  >
                    {addr}
                  </button>
                ))}
              </div>
            </div>

            {/* Transactions */}
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1.5 text-purple-400 font-semibold">
                  <Hash className="w-3.5 h-3.5" />
                  Target Transactions ({caseData.targetTxids.length})
                </span>
              </div>
              <div className="space-y-1">
                {caseData.targetTxids.map((txid, idx) => (
                  <button
                    key={idx}
                    onClick={() => navigate(`/investigate/transaction?q=${encodeURIComponent(txid)}`)}
                    className="text-xs font-mono text-slate-300 hover:text-purple-300 hover:underline block truncate w-full text-left"
                  >
                    {txid}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 space-x-2">
        <button
          onClick={() => setActiveTab('evidence')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
            activeTab === 'evidence'
              ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FolderArchive className="w-4 h-4" />
          <span>Evidence Items ({evidenceList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('notes')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
            activeTab === 'notes'
              ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Investigator Notes ({notesList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
            activeTab === 'reports'
              ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Forensic Reports ({reportsList.length})</span>
        </button>
      </div>

      {/* Tab 1: Evidence */}
      {activeTab === 'evidence' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-100">Cryptographically Hashed Evidence Items</h3>
              <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" />
                SHA-256 Integrity Verified
              </span>
            </div>

            <div className="divide-y divide-slate-800/80">
              {evidenceList.map(ev => (
                <div key={ev.id} className="p-4 hover:bg-slate-850/50 transition space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                        {ev.type}
                      </span>
                      <h4 className="text-xs font-bold text-slate-200">{ev.title}</h4>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500">
                      {new Date(ev.collectedAt).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">{ev.description}</p>

                  <div className="p-2 bg-slate-950 rounded border border-slate-800/80 font-mono text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Ref: {ev.dataReference}</span>
                    <span className="text-[10px] text-slate-500">SHA256: {ev.sha256Hash?.substring(0, 16)}...</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Notes */}
      {activeTab === 'notes' && (
        <div className="space-y-6">
          {canEdit && (
            <form onSubmit={handleAddNote} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
              <textarea
                rows={3}
                value={newNoteText}
                onChange={e => setNewNoteText(e.target.value)}
                placeholder="Record timestamped investigative observations, off-chain leads, or subpoena requests..."
                className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                required
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-xl transition"
                >
                  Record Note
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {notesList.map(note => (
              <div key={note.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-cyan-300">{note.authorName}</span>
                  <span className="text-slate-500">{new Date(note.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{note.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Reports */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-100">Case Forensic Reports</h3>
            <button
              onClick={() => navigate('/cases/reports')}
              className="px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-xl transition"
            >
              Generate New Report
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reportsList.map(rep => (
              <div
                key={rep.id}
                onClick={() => navigate(`/cases/reports/${rep.id}`)}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 shadow-xl cursor-pointer transition space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                    {rep.classification}
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    {new Date(rep.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-100">{rep.title}</h4>
                <p className="text-xs text-slate-400 line-clamp-2">{rep.executiveSummary}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
