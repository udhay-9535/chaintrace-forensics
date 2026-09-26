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
  Info,
  CheckCircle2,
  SlidersHorizontal,
  Flame,
  Fingerprint
} from 'lucide-react';
import { api } from '../../services/api';
import { 
  ForensicPatternAlert, 
  PatternTypologyType, 
  PatternRecognitionOverview, 
  PatternHopDetail, 
  MixingRoundDetail 
} from '../../types';
import { RiskBadge } from '../common/RiskBadge';

export const PatternRecognitionModule: React.FC = () => {
  const navigate = useNavigate();
  const [overview, setOverview] = useState<PatternRecognitionOverview | null>(null);
  const [selectedTypology, setSelectedTypology] = useState<string>('ALL');
  const [expandedPatternId, setExpandedPatternId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [evidenceAdded, setEvidenceAdded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadPatterns();
  }, []);

  const loadPatterns = async () => {
    try {
      setLoading(true);
      const data = await api.getPatternOverview();
      setOverview(data);
      if (data.recentAlerts.length > 0 && !expandedPatternId) {
        setExpandedPatternId(data.recentAlerts[0].id);
      }
    } catch (err) {
      console.error('Failed to load pattern recognition data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      const data = await api.refreshPatterns();
      setOverview(data);
    } catch (err) {
      console.error('Failed to refresh patterns', err);
    } finally {
      setRefreshing(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddToEvidence = async (alert: ForensicPatternAlert, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.addEvidence('case_lazarus_heist_01', {
        title: `AML Pattern Alert: ${alert.title}`,
        description: `${alert.summary} Detected indicators: ${alert.indicators.join('; ')}`,
        type: 'HEURISTIC_DETECTION',
        dataReference: alert.involvedTransactions[0] || alert.id
      });
      setEvidenceAdded(prev => ({ ...prev, [alert.id]: true }));
      setTimeout(() => {
        setEvidenceAdded(prev => ({ ...prev, [alert.id]: false }));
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
    const matchesType = selectedTypology === 'ALL' || alert.patternType === selectedTypology;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      alert.title.toLowerCase().includes(q) ||
      alert.id.toLowerCase().includes(q) ||
      alert.sourceAddress.toLowerCase().includes(q) ||
      alert.involvedAddresses.some(a => a.toLowerCase().includes(q)) ||
      alert.involvedTransactions.some(t => t.toLowerCase().includes(q)) ||
      alert.fatfCategory.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  return (
    <div id="pattern-recognition-dashboard-module" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-2xl relative overflow-hidden">
      {/* Subtle Background Glow */}
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Module Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5 relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-inner">
              <Fingerprint className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-100">
                  Forensic Pattern Recognition & Money-Laundering Typologies
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                  <Flame className="w-3 h-3" />
                  Live Heuristics Active
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Automated detection of serial peeling chains, CoinJoin/mixing rounds, layering fan-outs, and FATF-flagged structuring patterns.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            id="pattern-module-refresh-btn"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950/80 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-300 hover:text-slate-100 rounded-xl transition shadow"
            title="Re-run on-chain pattern detection heuristics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-cyan-400' : ''}`} />
            <span>{refreshing ? 'Scanning...' : 'Scan Patterns'}</span>
          </button>

          <button
            id="pattern-module-deep-dive-btn"
            onClick={() => navigate('/forensics/patterns')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/40 text-xs font-semibold text-cyan-300 rounded-xl transition shadow"
          >
            <span>Full Typology Lab</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Typology Quick Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 relative z-10">
        <button
          onClick={() => setSelectedTypology('ALL')}
          className={`p-3 rounded-xl border text-left transition relative ${
            selectedTypology === 'ALL'
              ? 'bg-slate-800/90 border-cyan-500 shadow-md shadow-cyan-500/10'
              : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
          }`}
        >
          <div className="text-[10px] font-mono uppercase text-slate-400 mb-1 flex items-center justify-between">
            <span>All Alerts</span>
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
          </div>
          <div className="text-xl font-bold font-mono text-slate-100">
            {overview?.totalDetected || 0}
          </div>
          <div className="text-[10px] text-slate-400 truncate mt-0.5">
            {( (overview?.totalVolumeSats || 0) / 1e8).toFixed(2)} BTC Tracked
          </div>
        </button>

        {(overview?.typologies || []).map(typ => {
          const isSelected = selectedTypology === typ.type;
          return (
            <button
              key={typ.type}
              id={`typology-tab-${typ.type.toLowerCase()}`}
              onClick={() => setSelectedTypology(isSelected ? 'ALL' : typ.type)}
              className={`p-3 rounded-xl border text-left transition relative ${
                isSelected
                  ? 'bg-slate-800/90 shadow-md'
                  : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
              }`}
              style={{ borderColor: isSelected ? typ.color : undefined }}
            >
              <div className="text-[10px] font-mono uppercase text-slate-400 mb-1 flex items-center justify-between">
                <span className="truncate pr-1">{typ.label}</span>
                {getTypologyIcon(typ.type)}
              </div>
              <div className="text-xl font-bold font-mono" style={{ color: typ.color }}>
                {typ.activeAlertsCount}
              </div>
              <div className="text-[10px] text-slate-400 truncate mt-0.5">
                {typ.avgConfidence}% Avg Conf
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800/90 relative z-10">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
          <input
            id="pattern-search-input"
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search pattern title, address, TxID, FATF indicator, or entity..."
            className="w-full pl-9 pr-4 py-1.5 bg-slate-900/90 border border-slate-700/60 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0 text-xs font-mono text-slate-400">
          <span>Showing:</span>
          <span className="text-cyan-400 font-bold">{filteredAlerts.length}</span>
          <span>of {overview?.totalDetected || 0} patterns</span>
        </div>
      </div>

      {/* Detected Patterns Feed */}
      <div className="space-y-3 relative z-10">
        {loading ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-cyan-400" />
            <span className="text-xs font-mono">Running cryptographic pattern recognition algorithms...</span>
          </div>
        ) : filteredAlerts.length === 0 ? (
          <div className="p-8 text-center bg-slate-950/40 rounded-xl border border-slate-800 text-slate-400 space-y-2">
            <Info className="w-6 h-6 text-slate-500 mx-auto" />
            <p className="text-xs">No active pattern alerts matched your filter criteria.</p>
            <button
              onClick={() => { setSelectedTypology('ALL'); setSearchQuery(''); }}
              className="text-xs text-cyan-400 hover:underline font-mono"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredAlerts.map(alert => {
            const isExpanded = expandedPatternId === alert.id;
            return (
              <div
                key={alert.id}
                id={`pattern-alert-card-${alert.id}`}
                className={`rounded-xl border transition overflow-hidden ${
                  isExpanded
                    ? 'bg-slate-950 border-cyan-500/50 shadow-xl'
                    : 'bg-slate-950/80 hover:bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Pattern Card Summary Bar */}
                <div
                  onClick={() => setExpandedPatternId(isExpanded ? null : alert.id)}
                  className="p-4 cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-3 select-none"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                      {getTypologyIcon(alert.patternType)}
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-bold text-cyan-400">{alert.id}</span>
                        <span className="text-[10px] px-2 py-0.2 rounded-full font-mono bg-slate-800 text-slate-300 border border-slate-700">
                          {alert.patternType.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[10px] px-2 py-0.2 rounded-full font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                          {alert.confidencePercent}% Confidence
                        </span>
                        {alert.hopCount > 1 && (
                          <span className="text-[10px] px-2 py-0.2 rounded-full font-mono bg-purple-500/10 text-purple-300 border border-purple-500/30">
                            {alert.hopCount} Hops
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                        <span>{alert.title}</span>
                      </h3>

                      <p className="text-xs text-slate-400 line-clamp-1">
                        {alert.summary}
                      </p>
                    </div>
                  </div>

                  {/* Right Side Stats & Actions */}
                  <div className="flex items-center gap-4 shrink-0 lg:self-center pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800/80 justify-between lg:justify-end">
                    <div className="text-right">
                      <div className="text-xs font-mono font-bold text-emerald-400">
                        {(alert.totalVolumeSats / 1e8).toFixed(4)} BTC
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">
                        ~${((alert.totalVolumeSats / 1e8) * 64200).toLocaleString(undefined, { maximumFractionDigits: 0 })} USD
                      </div>
                    </div>

                    <RiskBadge score={alert.riskScore} level={alert.severity as any} size="sm" />

                    <div className="text-slate-400 hover:text-slate-200">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Forensic Detail Drawer */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-800/80 bg-slate-950/90 space-y-4 animate-in fade-in">
                    {/* FATF Guideline Reference */}
                    <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs font-mono flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span className="font-bold">Compliance Classification:</span>
                        <span className="text-slate-300 font-sans">{alert.fatfCategory}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 shrink-0">
                        Detected: {new Date(alert.detectionTimestamp).toLocaleDateString()} {new Date(alert.detectionTimestamp).toLocaleTimeString()}
                      </span>
                    </div>

                    {/* Forensic Indicators List */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5 font-mono">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Cryptographic Evidence & Heuristic Indicators</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {alert.indicators.map((ind, idx) => (
                          <div key={idx} className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/70 text-xs text-slate-300 flex items-start gap-2">
                            <span className="text-cyan-400 font-mono text-[10px] mt-0.5 font-bold">0{idx + 1}.</span>
                            <span className="leading-relaxed">{ind}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Special Typology Visualizer 1: Peeling Chain Hop Sequence */}
                    {alert.patternType === 'PEELING_CHAIN' && alert.peelSteps && (
                      <div className="space-y-2 pt-1">
                        <div className="text-xs font-bold text-cyan-300 flex items-center justify-between font-mono">
                          <span className="flex items-center gap-1.5">
                            <Workflow className="w-3.5 h-3.5" />
                            <span>Deconstructed Peeling Chain Hops ({alert.peelSteps.length} Sequential Peels)</span>
                          </span>
                          <span className="text-[10px] text-slate-400 font-normal">
                            Serial 1-in-2-out topology with recursive change spending
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          {alert.peelSteps.map(step => (
                            <div key={step.hopIndex} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 text-xs font-mono">
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-1 pb-1.5 border-b border-slate-800/60">
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 font-bold text-[10px] border border-cyan-500/20">
                                    HOP #{step.hopIndex}
                                  </span>
                                  <span className="text-slate-300 font-bold truncate max-w-xs">
                                    Tx: {step.txid.substring(0, 16)}...
                                  </span>
                                </div>
                                <span className="text-[11px] text-slate-400">
                                  Fee: {step.feeSats.toLocaleString()} sats ({(step.inputVolumeSats / 1e8).toFixed(4)} BTC In)
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                                {/* Peel Spend Output */}
                                <div className="p-2.5 rounded-lg bg-slate-950 border border-rose-500/20 space-y-1">
                                  <div className="text-[10px] uppercase font-bold text-rose-400 flex items-center justify-between">
                                    <span>Peeled Spend Output (vout 0)</span>
                                    <span className="text-slate-300">{(step.spendAmountSats / 1e8).toFixed(4)} BTC</span>
                                  </div>
                                  <div className="text-[11px] text-slate-300 truncate font-mono">
                                    {step.spendOutputAddress}
                                  </div>
                                  {step.spendEntityType && (
                                    <div className="text-[10px] text-cyan-300">
                                      Attribution: {step.spendEntityType}
                                    </div>
                                  )}
                                </div>

                                {/* Fresh Change Remainder Output */}
                                <div className="p-2.5 rounded-lg bg-slate-950 border border-emerald-500/20 space-y-1">
                                  <div className="text-[10px] uppercase font-bold text-emerald-400 flex items-center justify-between">
                                    <span>Change Remainder Output (vout 1)</span>
                                    <span className="text-slate-300">{(step.changeAmountSats / 1e8).toFixed(4)} BTC</span>
                                  </div>
                                  <div className="text-[11px] text-slate-300 truncate font-mono">
                                    {step.changeOutputAddress}
                                  </div>
                                  <div className="text-[10px] text-slate-400 flex items-center justify-between">
                                    <span>Status: {step.isChangeSpent ? 'Spent in next peel' : 'Unspent UTXO (Active)'}</span>
                                    {step.nextTxid && <span className="text-cyan-400">Next &rarr;</span>}
                                  </div>
                                </div>
                              </div>

                              <p className="text-[11px] text-slate-400 pt-1 font-sans">
                                {step.action}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Special Typology Visualizer 2: Mixing Service / CoinJoin Round */}
                    {alert.patternType === 'MIXING_SERVICE' && alert.mixingDetails && (
                      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3 text-xs font-mono">
                        <div className="flex items-center justify-between border-b border-slate-800/70 pb-2">
                          <span className="font-bold text-rose-400 flex items-center gap-1.5">
                            <Shuffle className="w-3.5 h-3.5" />
                            <span>CoinJoin Pool Obfuscation Metrics</span>
                          </span>
                          <span className="text-slate-400 text-[11px]">
                            Service: {alert.mixingDetails.serviceName}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                            <div className="text-[10px] text-slate-400 uppercase">Anonymity Set</div>
                            <div className="text-lg font-bold text-rose-400">{alert.mixingDetails.anonymitySetSize}</div>
                            <div className="text-[9px] text-slate-500">Equal value peers</div>
                          </div>
                          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                            <div className="text-[10px] text-slate-400 uppercase">Uniform Denom</div>
                            <div className="text-lg font-bold text-cyan-300">
                              {(alert.mixingDetails.equalDenomSats / 1e8).toFixed(2)} BTC
                            </div>
                            <div className="text-[9px] text-slate-500">Per participant</div>
                          </div>
                          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                            <div className="text-[10px] text-slate-400 uppercase">Entropy Score</div>
                            <div className="text-lg font-bold text-purple-400">{alert.mixingDetails.entropyScore}/100</div>
                            <div className="text-[9px] text-slate-500">Shannon entropy index</div>
                          </div>
                          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                            <div className="text-[10px] text-slate-400 uppercase">Observed Taint</div>
                            <div className="text-lg font-bold text-amber-400">{alert.mixingDetails.observedTaintPercent}%</div>
                            <div className="text-[9px] text-slate-500">Forward propagation</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Recommended Investigative Action & Deep-Link Buttons */}
                    <div className="pt-2 flex flex-col md:flex-row md:items-center justify-between gap-3 border-t border-slate-800/80">
                      <div className="text-xs text-slate-400 max-w-xl">
                        <span className="font-bold text-slate-200">Recommended Action: </span>
                        <span>{alert.recommendedAction}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          onClick={(e) => handleAddToEvidence(alert, e)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition border ${
                            evidenceAdded[alert.id]
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                          }`}
                        >
                          {evidenceAdded[alert.id] ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Attached to Case</span>
                            </>
                          ) : (
                            <>
                              <PlusCircle className="w-3.5 h-3.5 text-cyan-400" />
                              <span>Add to Case</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => navigate(`/forensics/graph?q=${encodeURIComponent(alert.sourceAddress || alert.involvedTransactions[0])}`)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-cyan-300 transition"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Graph Flow</span>
                        </button>

                        <button
                          onClick={() => navigate(`/platform/ai-copilot?subject=${encodeURIComponent(alert.involvedTransactions[0] || alert.sourceAddress)}`)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-xs font-mono text-purple-300 transition"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                          <span>Copilot Explain</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
