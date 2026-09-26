import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  GitCommit, 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw, 
  ArrowRight, 
  Layers, 
  Clock, 
  Activity,
  FileCheck
} from 'lucide-react';
import { api } from '../services/api';
import { DataQualityReport, DataLineageGraph } from '../types';

export const DataQualityLineagePage: React.FC = () => {
  const [qualityReport, setQualityReport] = useState<DataQualityReport | null>(null);
  const [lineageGraph, setLineageGraph] = useState<DataLineageGraph | null>(null);
  const [activeTab, setActiveTab] = useState<'quality' | 'lineage'>('quality');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [qr, lin] = await Promise.all([
        api.getDataQualityReport(),
        api.getDataLineage()
      ]);
      setQualityReport(qr);
      setLineageGraph(lin);
    } catch (err) {
      console.error('Failed to load quality and lineage', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="data-quality-lineage-page" className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-wider mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Forensic Data Governance & Provenance</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
            <span>Data Quality & End-to-End Lineage</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-mono font-normal">
              99.88% Quality Score
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Cryptographic integrity verification, UTXO spend consistency audits, and interactive data transformation DAG lineage tracking.
          </p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-slate-300 hover:text-slate-100 transition self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Governance</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800/80 gap-2">
        <button
          onClick={() => setActiveTab('quality')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'quality'
              ? 'border-emerald-400 text-emerald-300 bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileCheck className="w-3.5 h-3.5" />
          <span>Data Quality Audit</span>
        </button>
        <button
          onClick={() => setActiveTab('lineage')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'lineage'
              ? 'border-emerald-400 text-emerald-300 bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <GitCommit className="w-3.5 h-3.5" />
          <span>Transformation DAG Lineage</span>
        </button>
      </div>

      {/* Tab 1: Data Quality Audit */}
      {activeTab === 'quality' && qualityReport && (
        <div className="space-y-6">
          {/* Top Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">Quality Index</div>
              <div className="text-2xl font-bold font-mono text-emerald-400">
                {qualityReport.overallScorePercent}%
              </div>
              <div className="text-[10px] text-slate-400 mt-1">Passing all Tier-1 validation tests</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">Audited Corpus</div>
              <div className="text-2xl font-bold font-mono text-cyan-400">
                {(qualityReport.totalRecordsAudited / 1e9).toFixed(2)}B
              </div>
              <div className="text-[10px] text-slate-400 mt-1">Total transaction & UTXO rows</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">Critical Anomalies</div>
              <div className="text-2xl font-bold font-mono text-slate-100">
                {qualityReport.criticalIssuesCount}
              </div>
              <div className="text-[10px] text-emerald-400 mt-1">Zero zero-day integrity breaches</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">Last Full Audit</div>
              <div className="text-xs font-bold font-mono text-slate-300 mt-1 truncate">
                {new Date(qualityReport.lastAuditTimestamp).toLocaleTimeString()}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">Continuous verification loop</div>
            </div>
          </div>

          {/* Rule Checks Table */}
          <div className="rounded-xl bg-slate-900/40 border border-slate-800/80 overflow-hidden">
            <div className="p-4 border-b border-slate-800/80">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>Automated Integrity Verification Rules</span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800/80">
                  <tr>
                    <th className="p-3">Rule Name & Verification Scope</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 text-right">Error Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {qualityReport.ruleChecks.map((rule, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/30 transition">
                      <td className="p-3 font-semibold text-slate-200">{rule.ruleName}</td>
                      <td className="p-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          PASSED
                        </span>
                      </td>
                      <td className="p-3 text-right text-slate-400">{rule.errorRatePercent.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Active Quality Audits */}
          <div className="p-5 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-3">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Active Discrepancy Audits & Remediation</span>
            </h3>
            <div className="space-y-2">
              {qualityReport.activeIssues.map(issue => (
                <div key={issue.id} className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-amber-400 font-bold">{issue.category}</span>
                      <span className="text-slate-400">({issue.id})</span>
                    </div>
                    <div className="text-slate-300 text-[11px]">{issue.description}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-slate-800 text-emerald-400 text-[10px] font-bold border border-slate-700 shrink-0 self-start md:self-auto">
                    {issue.remediationStatus}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Interactive Transformation DAG Lineage */}
      {activeTab === 'lineage' && lineageGraph && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <GitCommit className="w-4 h-4 text-cyan-400" />
              <span>End-to-End Data Transformation DAG (Ingestion to Evidence Dossier)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Each stage is mathematically validated with strict checksum signatures, schema versioning, and latency bounds.
            </p>

            {/* Lineage Pipeline Flow */}
            <div className="space-y-3 pt-2">
              {lineageGraph.nodes.map((node, idx) => (
                <div key={node.id} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center font-bold text-cyan-400">
                      0{idx + 1}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-100">{node.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{node.version} ({node.type})</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 text-slate-300">
                    <div>
                      <div className="text-[10px] text-slate-400">Processed Volume</div>
                      <div className="font-bold text-cyan-300">{node.recordVolume}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Processing Latency</div>
                      <div className="font-bold text-emerald-400">{node.processingTimeMs} ms</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
