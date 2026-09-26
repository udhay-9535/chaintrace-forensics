import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { ForensicReport } from '../types';
import { 
  FileText, 
  ArrowLeft, 
  Download, 
  Printer, 
  Lock, 
  CheckCircle2, 
  ShieldCheck, 
  Building2, 
  Calendar, 
  User 
} from 'lucide-react';

export const ReportDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [report, setReport] = useState<ForensicReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const data = await api.getReport(id);
        setReport(data);
      } catch (err) {
        console.error('Failed to load report:', err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadMarkdown = () => {
    if (!report) return;
    const md = `# ${report.title}
**Classification:** ${report.classification}
**Case Reference:** ${report.caseId}
**Author:** ${report.authorName} (${report.authorRole})
**Date:** ${new Date(report.createdAt).toISOString()}

## Executive Summary
${report.executiveSummary}

## Methodology & Heuristics Applied
${report.methodology}

## Primary Findings & Evidence Analysis
${report.findings}

## Evidentiary Exhibits
${report.evidenceExhibits.map(e => `- Exhibit ${e.exhibitNumber}: ${e.title} (${e.dataReference}) - SHA256: ${e.sha256Hash}`).join('\n')}

## Conclusion & Recovery Roadmap
${report.conclusion}

---
*ChainTrace Forensics Intelligence Engine v4.8 - Integrity Sealed*
`;
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forensic-report-${report.id}.md`;
    a.click();
  };

  if (!report) return null;

  return (
    <div id="report-detail-page" className="p-6 space-y-6 max-w-5xl mx-auto animate-in fade-in">
      {/* Action Header */}
      <div className="flex items-center justify-between no-print">
        <button
          onClick={() => navigate('/cases/reports')}
          className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Reports</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Markdown</span>
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-lg transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Official Forensic Report Document Canvas */}
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 sm:p-12 shadow-2xl space-y-8 text-slate-200 font-sans leading-relaxed">
        {/* Document Header */}
        <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono text-xs font-bold">
                {report.classification}
              </span>
              <span className="text-xs font-mono text-slate-400">
                CASE ID: {report.caseId}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              {report.title}
            </h1>
          </div>

          <div className="text-right text-xs font-mono text-slate-400 space-y-0.5">
            <div>Author: <span className="text-slate-200 font-bold">{report.authorName}</span></div>
            <div>Title: {report.authorRole}</div>
            <div>Date: {new Date(report.createdAt).toLocaleDateString()}</div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="space-y-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-cyan-400">
            1. Executive Summary
          </h2>
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-300">
            {report.executiveSummary}
          </div>
        </div>

        {/* Methodology */}
        <div className="space-y-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-cyan-400">
            2. Applied Scientific Methodology & Heuristics
          </h2>
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-300">
            {report.methodology}
          </div>
        </div>

        {/* Findings */}
        <div className="space-y-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-cyan-400">
            3. Forensic Findings & UTXO Flow Breakdown
          </h2>
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-300 whitespace-pre-line">
            {report.findings}
          </div>
        </div>

        {/* Evidence Exhibits Table */}
        <div className="space-y-3">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-cyan-400">
            4. Evidentiary Exhibits (FRE 902 Verified)
          </h2>
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-800/80">
            {report.evidenceExhibits.map(ex => (
              <div key={ex.exhibitNumber} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5 min-w-0">
                  <span className="font-mono text-cyan-400 font-bold">Exhibit {ex.exhibitNumber}: {ex.title}</span>
                  <p className="font-mono text-slate-400 break-all">{ex.dataReference}</p>
                </div>
                <div className="font-mono text-right shrink-0">
                  <span className="text-slate-500 text-[10px] block">SHA-256 HASH</span>
                  <span className="text-emerald-400 text-[11px]">{ex.sha256Hash?.substring(0, 16)}...</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Conclusion */}
        <div className="space-y-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-cyan-400">
            5. Conclusion & Actionable Recovery Roadmap
          </h2>
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-300">
            {report.conclusion}
          </div>
        </div>

        {/* Signature & Seal */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-slate-200 font-bold">CHAINTRACE FORENSICS SECURE SEAL</div>
              <div className="text-[10px] text-slate-500">Cryptographically Signed & Timestamped</div>
            </div>
          </div>

          <div className="text-right">
            <div>Special Agent Udhay</div>
            <div className="text-[10px] text-slate-500">Cyber Forensics & Financial Crimes</div>
          </div>
        </div>
      </div>
    </div>
  );
};
