import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ForensicReport } from '../types';
import { FileText, Plus, Search, ExternalLink, Download, Lock, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<ForensicReport[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { user, canEdit } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadReports = async () => {
      setIsLoading(true);
      try {
        const data = await api.getReports();
        setReports(data);
      } catch (err) {
        console.error('Failed to load reports:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadReports();
  }, []);

  return (
    <div id="reports-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 bg-emerald-950/70 px-2 py-0.5 rounded border border-emerald-800">
              COURT-READY EXPERT TESTIMONY
            </span>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
              ISO/IEC 27037 FORENSIC STANDARD
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">Forensic Investigation Reports</h1>
          <p className="text-xs text-slate-400">
            Exportable expert witness dossiers, executive summaries, fund recovery roadmaps, and evidence exhibits.
          </p>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map(rep => (
          <div
            key={rep.id}
            id={`report-card-${rep.id}`}
            onClick={() => navigate(`/cases/reports/${rep.id}`)}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 shadow-xl cursor-pointer transition space-y-4 flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                  {rep.classification}
                </span>
                <span className="text-xs font-mono text-slate-500">
                  {new Date(rep.createdAt).toLocaleDateString()}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-100 group-hover:text-cyan-300 transition">
                {rep.title}
              </h3>

              <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                {rep.executiveSummary}
              </p>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1 text-xs">
                <div className="text-slate-400">Primary Conclusion:</div>
                <p className="text-slate-200 text-[11px] line-clamp-2">{rep.conclusion}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>Author: {rep.authorName}</span>
              <span className="text-cyan-400 flex items-center gap-1 group-hover:translate-x-0.5 transition">
                <span>View Report</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
