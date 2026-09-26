import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Workflow,
  Shuffle,
  GitFork,
  GitMerge,
  Layers,
  ShieldAlert,
  Search,
  RefreshCw,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ExternalLink,
  PlusCircle,
  Sparkles,
  CheckCircle2,
  Fingerprint,
  Flame,
  FileDown,
  Sliders,
  Shield,
  Activity,
  Network
} from 'lucide-react';
import { api } from '../services/api';
import {
  ForensicPatternAlert,
  PatternTypologyType,
  PatternRecognitionOverview,
  PatternHopDetail,
  MixingRoundDetail
} from '../types';
import { RiskBadge } from '../components/common/RiskBadge';

export const PatternRecognitionPage: React.FC = () => {
  const navigate = useNavigate();
  const [overview, setOverview] = useState<PatternRecognitionOverview | null>(null);
  const [selectedTypology, setSelectedTypology] = useState<string>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [scanQuery, setScanQuery] = useState<string>('');
  const [scanResult, setScanResult] = useState<any | null>(null);
  const [scanning, setScanning] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'alerts' | 'peel_simulator' | 'mixer_lab' | 'fatf_matrix'>('alerts');
  const [evidenceAttached, setEvidenceAttached] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadOverview();
  }, []);

  const loadOverview = async () => {
    try {
      setLoading(true);
      const data = await api.getPatternOverview();
      setOverview(data);
      if (data.recentAlerts.length > 0 && !expandedId) {
        setExpandedId(data.recentAlerts[0].id);
      }
    } catch (err) {
      console.error('Failed to load pattern recognition data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanQuery.trim()) return;
    try {
      setScanning(true);
      const res = await api.scanPattern(scanQuery.trim());
      setScanResult(res);
    } catch (err) {
      console.error('Scan failed', err);
    } finally {
      setScanning(false);
    }
  };

  const handleAttachEvidence = async (alert: ForensicPatternAlert) => {
    try {
      await api.addEvidence('case_lazarus_heist_01', {
        title: `AML Typology Evidence: ${alert.title}`,
        description: `Pattern ID: ${alert.id} | Severity: ${alert.severity} | ${alert.summary}`,
        type: 'HEURISTIC_DETECTION',
        dataReference: alert.involvedTransactions[0] || alert.id
      });
      setEvidenceAttached(prev => ({ ...prev, [alert.id]: true }));
      setTimeout(() => {
        setEvidenceAttached(prev => ({ ...prev, [alert.id]: false }));
      }, 3000);
    } catch (err) {
      console.error('Failed to attach evidence', err);
    }
  };

  const getTypologyIcon = (type: PatternTypologyType) => {
    switch (type) {
      case 'PEELING_CHAIN':
        return <Workflow className="w-4 h-4 text-cyan-400" />;
      case 'MIXING_SERVICE':
        return <Shuffle className="w-4 h-4 text-rose-400" />;
      case 'RAPID_FAN_OUT':
        return <GitFork className="w-4 h-4 text-purple-400" />;
      case 'FAN_IN_CONSOLIDATION':
        return <GitMerge className="w-4 h-4 text-emerald-400" />;
      case 'STRUCTURING_SMURFING':
        return <Layers className="w-4 h-4 text-amber-400" />;
      case 'RANSOMWARE_DRAIN':
        return <ShieldAlert className="w-4 h-4 text-red-500" />;
      default:
        return <Fingerprint className="w-4 h-4 text-slate-400" />;
    }
  };

  const filteredAlerts = (overview?.recentAlerts || []).filter(alert => {
    if (selectedTypology === 'ALL') return true;
    return alert.patternType === selectedTypology;
  });

  return (
    <div id="pattern-recognition-page" className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
            <Fingerprint className="w-3.5 h-3.5" />
            <span>Forensic Behavioral Intelligence</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
            <span>Pattern Recognition & Money-Laundering Typologies</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/30 font-mono font-normal flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping"></span>
              {overview?.criticalCount || 2} Critical Typologies Active
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Deconstruct complex obfuscation schemes including serial peeling chains, CoinJoin/WabiSabi mixing rounds, layering fan-outs, and FATF Red Flag violations.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={loadOverview}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-slate-300 hover:text-slate-100 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Re-Scan Ledger</span>
          </button>
        </div>
      </div>

      {/* Top Level Metric KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="text-[11px] font-mono uppercase text-slate-400">Total Detected Patterns</div>
          <div className="text-2xl font-bold font-mono text-cyan-400">
            {overview?.totalDetected || 0}
          </div>
          <div className="text-[10px] text-slate-400">Across {overview?.analyzedTxCount || 0} transactions</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="text-[11px] font-mono uppercase text-slate-400">Critical / High Severity</div>
          <div className="text-2xl font-bold font-mono text-rose-400">
            {(overview?.criticalCount || 0) + (overview?.highCount || 0)}
          </div>
          <div className="text-[10px] text-rose-400">Requiring immediate SAR filing</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="text-[11px] font-mono uppercase text-slate-400">Tracked Obfuscated Volume</div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {((overview?.totalVolumeSats || 0) / 1e8).toFixed(2)} BTC
          </div>
          <div className="text-[10px] text-slate-400">~${(((overview?.totalVolumeSats || 0) / 1e8) * 64200).toLocaleString(undefined, { maximumFractionDigits: 0 })} USD</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="text-[11px] font-mono uppercase text-slate-400">Average Confidence</div>
          <div className="text-2xl font-bold font-mono text-purple-400">
            94.8%
          </div>
          <div className="text-[10px] text-purple-400">Heuristic accuracy rating</div>
        </div>
      </div>

      {/* Target Scanner Input Bar */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-slate-800 space-y-3 shadow-xl">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-200">
          <Search className="w-4 h-4 text-cyan-400" />
          <span>Real-Time Pattern & Typology Target Scanner</span>
        </div>
        <form onSubmit={handleRunScan} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={scanQuery}
              onChange={e => setScanQuery(e.target.value)}
              placeholder="Enter Bitcoin address (e.g. 1LazarusHeist...) or TxID to scan for money-laundering patterns..."
              className="w-full pl-4 pr-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <button
            type="submit"
            disabled={scanning}
            className="px-6 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 transition flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
            <span>{scanning ? 'Analyzing Topology...' : 'Scan Target'}</span>
          </button>
        </form>

        {scanResult && (
          <div className="p-3.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs font-mono space-y-2 animate-in fade-in">
            <div className="flex items-center justify-between text-cyan-300 font-bold">
              <span>Scan Results for: {scanResult.query}</span>
              <span>{scanResult.matchCount} Pattern(s) Matched</span>
            </div>
            {scanResult.matchCount > 0 ? (
              <div className="space-y-1 text-slate-300">
                {scanResult.matches.map((m: any) => (
                  <div key={m.id} className="p-2 rounded bg-slate-900 flex items-center justify-between">
                    <span>{m.title} ({m.patternType})</span>
                    <span className="text-rose-400 font-bold">{m.confidencePercent}% Conf</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-slate-400">No anomalous AML typologies detected for this subject.</div>
            )}
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 gap-2">
        <button
          onClick={() => setActiveTab('alerts')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'alerts'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Fingerprint className="w-3.5 h-3.5" />
          <span>Active AML Pattern Alerts ({overview?.totalDetected || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('peel_simulator')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'peel_simulator'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Workflow className="w-3.5 h-3.5" />
          <span>Peeling Chain Deconstruction Lab</span>
        </button>

        <button
          onClick={() => setActiveTab('mixer_lab')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'mixer_lab'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>CoinJoin & Mixer Anonymity Analyzer</span>
        </button>

        <button
          onClick={() => setActiveTab('fatf_matrix')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'fatf_matrix'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>FATF Red Flags & Typology Matrix</span>
        </button>
      </div>

      {/* TAB 1: ACTIVE ALERTS */}
      {activeTab === 'alerts' && (
        <div className="space-y-6">
          {/* Typology Quick Category Chips */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedTypology('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition ${
                selectedTypology === 'ALL'
                  ? 'bg-slate-800 border-cyan-500 text-cyan-300'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              All Typologies ({overview?.totalDetected || 0})
            </button>
            {(overview?.typologies || []).map(t => (
              <button
                key={t.type}
                onClick={() => setSelectedTypology(t.type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition flex items-center gap-1.5 ${
                  selectedTypology === t.type
                    ? 'bg-slate-800 text-slate-100 shadow'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
                style={{ borderColor: selectedTypology === t.type ? t.color : undefined }}
              >
                {getTypologyIcon(t.type)}
                <span>{t.label} ({t.activeAlertsCount})</span>
              </button>
            ))}
          </div>

          {/* Alerts List */}
          <div className="space-y-3">
            {filteredAlerts.map(alert => {
              const isExpanded = expandedId === alert.id;
              return (
                <div
                  key={alert.id}
                  className={`rounded-2xl border transition overflow-hidden ${
                    isExpanded
                      ? 'bg-slate-950 border-cyan-500/40 shadow-xl'
                      : 'bg-slate-950/80 hover:bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div
                    onClick={() => setExpandedId(isExpanded ? null : alert.id)}
                    className="p-5 cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-4 select-none"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                        {getTypologyIcon(alert.patternType)}
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono font-bold text-cyan-400">{alert.id}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-slate-800 text-slate-300 border border-slate-700">
                            {alert.patternType.replace(/_/g, ' ')}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                            {alert.confidencePercent}% Confidence
                          </span>
                          {alert.hopCount > 1 && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-purple-500/10 text-purple-300 border border-purple-500/30">
                              {alert.hopCount} Serial Hops
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-slate-100">{alert.title}</h3>
                        <p className="text-xs text-slate-400">{alert.summary}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-5 shrink-0 justify-between lg:justify-end border-t lg:border-t-0 border-slate-800 pt-2 lg:pt-0">
                      <div className="text-right font-mono">
                        <div className="text-sm font-bold text-emerald-400">
                          {(alert.totalVolumeSats / 1e8).toFixed(4)} BTC
                        </div>
                        <div className="text-[10px] text-slate-500">
                          ~${((alert.totalVolumeSats / 1e8) * 64200).toLocaleString(undefined, { maximumFractionDigits: 0 })} USD
                        </div>
                      </div>

                      <RiskBadge score={alert.riskScore} level={alert.severity as any} size="sm" />

                      <div className="text-slate-400">
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-6 pb-6 pt-2 border-t border-slate-800/80 bg-slate-950 space-y-4 animate-in fade-in">
                      {/* Classification banner */}
                      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono flex flex-col md:flex-row md:items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-amber-400">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span className="font-bold">FATF Classification:</span>
                          <span className="text-slate-200 font-sans">{alert.fatfCategory}</span>
                        </div>
                        <span className="text-[11px] text-slate-500">
                          Detected: {new Date(alert.detectionTimestamp).toLocaleString()}
                        </span>
                      </div>

                      {/* Technical Indicators */}
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-300 flex items-center gap-2 font-mono">
                          <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                          <span>Forensic Indicators & Mathematical Signals</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {alert.indicators.map((ind, idx) => (
                            <div key={idx} className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
                              <span className="text-cyan-400 font-mono text-[10px] font-bold mt-0.5">0{idx + 1}.</span>
                              <span className="leading-relaxed">{ind}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Peeling Chain Step Sequence */}
                      {alert.patternType === 'PEELING_CHAIN' && alert.peelSteps && (
                        <div className="space-y-3 pt-2">
                          <div className="text-xs font-bold text-cyan-300 flex items-center justify-between font-mono">
                            <span className="flex items-center gap-2">
                              <Workflow className="w-4 h-4" />
                              <span>Deconstructed Peeling Chain Hops ({alert.peelSteps.length} Sequential Peels)</span>
                            </span>
                          </div>

                          <div className="space-y-2">
                            {alert.peelSteps.map(step => (
                              <div key={step.hopIndex} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs font-mono">
                                <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                                  <span className="font-bold text-cyan-400">HOP #{step.hopIndex} (Tx: {step.txid.substring(0, 20)}...)</span>
                                  <span className="text-slate-400">Fee: {step.feeSats.toLocaleString()} sats</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                                  <div className="p-3 rounded-lg bg-slate-950 border border-rose-500/30">
                                    <div className="text-[10px] text-rose-400 font-bold uppercase">Peeled Spend Output (vout 0)</div>
                                    <div className="text-sm font-bold text-slate-100">{(step.spendAmountSats / 1e8).toFixed(4)} BTC</div>
                                    <div className="text-[11px] text-slate-400 truncate">{step.spendOutputAddress}</div>
                                    {step.spendEntityType && <div className="text-[10px] text-cyan-300 mt-1">Entity: {step.spendEntityType}</div>}
                                  </div>
                                  <div className="p-3 rounded-lg bg-slate-950 border border-emerald-500/30">
                                    <div className="text-[10px] text-emerald-400 font-bold uppercase">Change Remainder Output (vout 1)</div>
                                    <div className="text-sm font-bold text-slate-100">{(step.changeAmountSats / 1e8).toFixed(4)} BTC</div>
                                    <div className="text-[11px] text-slate-400 truncate">{step.changeOutputAddress}</div>
                                    <div className="text-[10px] text-slate-400 mt-1">
                                      Status: {step.isChangeSpent ? 'Spent in downstream hop' : 'Unspent UTXO (Active)'}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action footer */}
                      <div className="pt-3 flex flex-col md:flex-row md:items-center justify-between gap-3 border-t border-slate-800">
                        <div className="text-xs text-slate-400">
                          <span className="font-bold text-slate-200">Recommended Action: </span>
                          <span>{alert.recommendedAction}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleAttachEvidence(alert)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition border ${
                              evidenceAttached[alert.id]
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            <PlusCircle className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{evidenceAttached[alert.id] ? 'Attached' : 'Add to Case'}</span>
                          </button>
                          <button
                            onClick={() => navigate(`/forensics/graph?q=${encodeURIComponent(alert.sourceAddress || alert.involvedTransactions[0])}`)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-xs font-mono text-cyan-300 transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Trace in Graph</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: PEELING CHAIN LAB */}
      {activeTab === 'peel_simulator' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Workflow className="w-4 h-4 text-cyan-400" />
                  <span>Peeling Chain Anatomy & Deconstruction Simulator</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  How criminal threat actors peel funds off high-value UTXOs while systematically forwarding change to avoid static cluster aggregation.
                </p>
              </div>
            </div>

            {/* Interactive Step Simulator */}
            <div className="relative pl-6 border-l-2 border-cyan-500/40 space-y-6 pt-2">
              <div className="space-y-1 relative">
                <span className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-cyan-400 ring-4 ring-slate-900" />
                <div className="text-xs font-mono font-bold text-cyan-400 uppercase">Stage 1: Ransom / Exploit Vault Inception (4.85 BTC)</div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-2">
                  <div className="text-slate-300">Origin Address: <span className="text-cyan-300">1LazarusHeistVictimDrain99x8a7b6c5d4e</span></div>
                  <div className="text-slate-400">Threat Actor merges 3 victim loot UTXOs using multi-input co-spending (H1 heuristic trigger).</div>
                </div>
              </div>

              <div className="space-y-1 relative">
                <span className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-rose-400 ring-4 ring-slate-900" />
                <div className="text-xs font-mono font-bold text-rose-400 uppercase">Stage 2: Peel Hop #1 (4.00 BTC Spend + 0.8499 BTC Fresh Change)</div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-2">
                  <div className="flex items-center justify-between">
                    <span>TxID: <span className="text-slate-300">e8c3b7a1f9e2d4c6b8a0...</span></span>
                    <span className="text-rose-400 font-bold">Peeled 4.00 BTC</span>
                  </div>
                  <div className="text-slate-400">Spend output routed to intermediate holding node (3LazarusPeelChainIntermediateHop88v7w) while fresh change UTXO is parked.</div>
                </div>
              </div>

              <div className="space-y-1 relative">
                <span className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-purple-400 ring-4 ring-slate-900" />
                <div className="text-xs font-mono font-bold text-purple-400 uppercase">Stage 3: Peel Hop #2 (3.00 BTC Mix Deposit + 0.9999 BTC Remainder)</div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-2">
                  <div className="flex items-center justify-between">
                    <span>TxID: <span className="text-slate-300">a1b2c3d4e5f6a7b8c9d0...</span></span>
                    <span className="text-purple-400 font-bold">CoinJoin Entry: 3.00 BTC</span>
                  </div>
                  <div className="text-slate-400">Peeled 3.00 BTC into Wasabi privacy pool. Secondary change address remains active unspent UTXO.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MIXER LAB */}
      {activeTab === 'mixer_lab' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Shuffle className="w-4 h-4 text-rose-400" />
                  <span>CoinJoin & Privacy Mixing Pool Decomposition</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Quantitative analysis of equal denomination distribution, Shannon entropy, and coordinator fee extraction.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-slate-400 text-[11px] uppercase font-bold">Equal Denomination Uniformity</div>
                <div className="text-xl font-bold text-rose-400">1.00000000 BTC</div>
                <div className="text-slate-400 text-[10px]">3 of 4 outputs match exact standard mixing quantum.</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-slate-400 text-[11px] uppercase font-bold">Cryptographic Entropy Index</div>
                <div className="text-xl font-bold text-purple-400">92 / 100</div>
                <div className="text-slate-400 text-[10px]">High anonymity set; breaks 1-to-1 deterministic mapping.</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-slate-400 text-[11px] uppercase font-bold">Coordinator Peel Fee</div>
                <div className="text-xl font-bold text-amber-400">0.999846 BTC</div>
                <div className="text-slate-400 text-[10px]">Coordinator reward fee output at vout index 3.</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FATF MATRIX */}
      {activeTab === 'fatf_matrix' && (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-800">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span>International FATF & FinCEN Typology Alignment Matrix</span>
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">FATF / FinCEN Standard</th>
                  <th className="p-3">Typology Name</th>
                  <th className="p-3">Technical Detection Method</th>
                  <th className="p-3 text-center">Threat Level</th>
                  <th className="p-3">Mandatory Remediation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                <tr className="hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-amber-400">FATF Typology 2.3</td>
                  <td className="p-3 text-slate-100 font-semibold">Peeling Chains</td>
                  <td className="p-3 text-slate-400">1-in-2-out serial change detection (H2 heuristic)</td>
                  <td className="p-3 text-center"><span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">CRITICAL</span></td>
                  <td className="p-3 text-slate-300">Freeze change outputs; SAR escalation</td>
                </tr>
                <tr className="hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-amber-400">FATF Red Flag 3.1</td>
                  <td className="p-3 text-slate-100 font-semibold">CoinJoin Mixers</td>
                  <td className="p-3 text-slate-400">Multi-party equal-denomination round clustering</td>
                  <td className="p-3 text-center"><span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">CRITICAL</span></td>
                  <td className="p-3 text-slate-300">Apply taint multiplier; VASP enhanced CDD</td>
                </tr>
                <tr className="hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-amber-400">FATF Indicator 1.4</td>
                  <td className="p-3 text-slate-100 font-semibold">Rapid Fan-Out</td>
                  <td className="p-3 text-slate-400">High output branching to fresh unspent wallets</td>
                  <td className="p-3 text-center"><span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold">HIGH</span></td>
                  <td className="p-3 text-slate-300">Monitor leaf consolidation transactions</td>
                </tr>
                <tr className="hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-amber-400">FATF Red Flag 4.2</td>
                  <td className="p-3 text-slate-100 font-semibold">Structuring & Smurfing</td>
                  <td className="p-3 text-slate-400">Repeated sub-threshold bursts (&lt; $10k equivalent)</td>
                  <td className="p-3 text-center"><span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">HIGH</span></td>
                  <td className="p-3 text-slate-300">Cluster 24h volume aggregation & CTR filing</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
