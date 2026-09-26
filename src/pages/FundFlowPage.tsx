import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { FundFlowAnalysisResult, FundFlowHop } from '../types';
import { 
  TrendingUp, 
  Search, 
  ArrowRight, 
  Split, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  ExternalLink,
  Layers,
  Sparkles,
  Loader2,
  FileCheck,
  Download,
  Share2,
  RefreshCw,
  Sliders,
  GitBranch,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Copy,
  Check,
  RotateCcw,
  Network
} from 'lucide-react';
import { FlowSankeyDiagram } from '../components/fundflow/FlowSankeyDiagram';
import { TaintDecayChart } from '../components/fundflow/TaintDecayChart';
import { EvidenceAttachModal } from '../components/fundflow/EvidenceAttachModal';

const PRESETS = [
  {
    id: 'lazarus-binance',
    label: 'Lazarus Heist -> Binance Hot Wallet',
    badge: 'PEEL CHAIN + MIXER',
    source: '1LazarusHeistVictimDrain99x8a7b6c5d4e',
    destination: 'bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h',
    maxHops: 5,
    methodology: 'FIFO Tracing' as const,
    flowMode: 'point_to_point' as const,
    description: 'Traces the 2026 Lazarus nation-state drain through an intermediate peel hop and Wasabi mixing pool to Binance Hot Wallet deposit.'
  },
  {
    id: 'lazarus-consolidation',
    label: 'Lazarus Drain -> Exchange Sweeping',
    badge: '4-HOP MULTI-TIER',
    source: '1LazarusHeistVictimDrain99x8a7b6c5d4e',
    destination: '3FHNBLobJgmTwNmTkmLHb6Gv9hC1pP6Lg4',
    maxHops: 5,
    methodology: 'FIFO Tracing' as const,
    flowMode: 'point_to_point' as const,
    description: 'Traces complete multi-hop path reaching institutional multi-sig custody.'
  },
  {
    id: 'wasabi-exit',
    label: 'Wasabi Mixer -> Binance Deposit',
    badge: 'COINJOIN DECONSTRUCTION',
    source: 'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
    destination: 'bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h',
    maxHops: 3,
    methodology: 'CoinJoin Isolation' as const,
    flowMode: 'point_to_point' as const,
    description: 'Deconstructs equal-value CoinJoin round entropy and traces exit payload to exchange liquidity.'
  },
  {
    id: 'antpool-mining',
    label: 'AntPool Mining -> Stratum Payouts',
    badge: 'FORWARD DISPERSAL TREE',
    source: '12dRugNcdxqvDc5ZdNxqqRMr59Q28U3Kmw',
    destination: '',
    maxHops: 4,
    methodology: 'Proportional Flow' as const,
    flowMode: 'forward_tree' as const,
    description: 'Forward tree expansion tracing virgin coinbase block reward distribution downstream to worker wallets.'
  }
];

export const FundFlowPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Form State
  const [source, setSource] = useState<string>(searchParams.get('source') || '1LazarusHeistVictimDrain99x8a7b6c5d4e');
  const [destination, setDestination] = useState<string>(searchParams.get('destination') || searchParams.get('dest') || 'bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3h');
  const [maxHops, setMaxHops] = useState<number>(Number(searchParams.get('maxHops')) || 5);
  const [methodology, setMethodology] = useState<string>(searchParams.get('methodology') || 'FIFO Tracing');
  const [flowMode, setFlowMode] = useState<'point_to_point' | 'forward_tree' | 'backward_provenance'>('point_to_point');
  const [minAmountBtc, setMinAmountBtc] = useState<number>(0);
  const [includeChange, setIncludeChange] = useState<boolean>(true);

  // Result & View State
  const [result, setResult] = useState<FundFlowAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'pipeline' | 'hops' | 'decay' | 'tree' | 'sar'>('pipeline');
  const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const executeTrace = async (src = source, dest = destination, hops = maxHops, meth = methodology, mode = flowMode) => {
    if (!src.trim()) return;
    if (mode === 'point_to_point' && !dest.trim()) {
      setErrorText('Please specify a target destination address for Point-to-Point path tracing, or switch to Forward Tree mode.');
      return;
    }

    setErrorText(null);
    setIsLoading(true);

    try {
      const data = await api.traceFundFlow({
        source: src.trim(),
        destination: mode === 'point_to_point' ? dest.trim() : '',
        maxHops: hops,
        methodology: meth,
        flowMode: mode,
        minAmountSats: Math.round(minAmountBtc * 1e8),
        includeChange
      });
      setResult(data);
    } catch (err: any) {
      console.error('Failed to trace fund flow:', err);
      setErrorText(err.message || 'Failed to execute fund flow trace');
    } finally {
      setIsLoading(false);
    }
  };

  // Run on initial mount
  useEffect(() => {
    executeTrace();
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleLoadPreset = (preset: typeof PRESETS[0]) => {
    setSource(preset.source);
    setDestination(preset.destination);
    setMaxHops(preset.maxHops);
    setMethodology(preset.methodology);
    setFlowMode(preset.flowMode);
    executeTrace(preset.source, preset.destination, preset.maxHops, preset.methodology, preset.flowMode);
  };

  const handleExportJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fund-flow-trace-${result.source.substring(0, 8)}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendToCopilot = () => {
    if (!result) return;
    const prompt = `Analyze this fund flow trace: Source ${result.source} (${result.sourceEntity || 'Attributed'}) to Destination ${result.destination || 'Downstream Tree'} (${result.destinationEntity || 'Exit VASP'}). Total hops: ${result.shortestPathHops}, Taint: ${result.taintPercentage}%, Methodology: ${result.methodology}. Explain the money laundering layering typology and recommend SAR filing requirements.`;
    navigate(`/copilot?prompt=${encodeURIComponent(prompt)}`);
  };

  const handleOpenInGraph = () => {
    if (!result) return;
    navigate(`/forensics/graph?q=${result.source}`);
  };

  return (
    <div id="fund-flow-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Top Banner Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 bg-indigo-950/70 px-2 py-0.5 rounded border border-indigo-800 font-bold">
                TAINT PROPAGATION & UTXO FLOW SOLVER
              </span>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800">
                15B DISTRIBUTED DATA LAKE
              </span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                FIFO & HAIR CUT ENGINES
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
              <span>Fund Flow & Taint Analysis Suite</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-slate-400 max-w-3xl">
              Trace forward and backward multi-hop fund dispersal, compute mathematical taint dissipation, and deconstruct complex laundering pathways from genesis theft to exchange cash-outs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {result && (
              <>
                <button
                  onClick={() => setIsEvidenceModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-mono font-bold transition shadow-sm"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  <span>Attach Evidence</span>
                </button>

                <button
                  onClick={handleSendToCopilot}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 rounded-xl text-xs font-mono font-bold transition shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Copilot SAR</span>
                </button>

                <button
                  onClick={handleOpenInGraph}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-mono font-bold transition shadow-sm"
                >
                  <Network className="w-3.5 h-3.5" />
                  <span>Graph Explorer</span>
                </button>

                <button
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-mono transition"
                  title="Export JSON"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>JSON</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Forensic Preset Chips */}
        <div className="pt-3 border-t border-slate-800/80 space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-bold">
            Live Case Scenario Presets:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {PRESETS.map(preset => (
              <button
                key={preset.id}
                onClick={() => handleLoadPreset(preset)}
                className="text-left p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-950 transition group space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono font-bold text-indigo-400 bg-indigo-950/80 px-1.5 py-0.5 rounded border border-indigo-800">
                    {preset.badge}
                  </span>
                  <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-indigo-400 transition" />
                </div>
                <p className="text-xs font-bold text-slate-200 group-hover:text-white truncate">
                  {preset.label}
                </p>
                <p className="text-[10px] text-slate-500 line-clamp-1">
                  {preset.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Configuration & Search Panel */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-5">
        {/* Flow Mode Tabs */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setFlowMode('point_to_point');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition flex items-center gap-1.5 ${
                flowMode === 'point_to_point'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200'
              }`}
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>Point-to-Point Path Tracer</span>
            </button>

            <button
              onClick={() => {
                setFlowMode('forward_tree');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition flex items-center gap-1.5 ${
                flowMode === 'forward_tree'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Forward Dispersal Tree</span>
            </button>

            <button
              onClick={() => {
                setFlowMode('backward_provenance');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition flex items-center gap-1.5 ${
                flowMode === 'backward_provenance'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Backward Origin Provenance</span>
            </button>
          </div>

          <span className="text-[11px] font-mono text-slate-500 hidden md:inline">
            Mode: <strong className="text-slate-300">{flowMode.replace('_', ' ').toUpperCase()}</strong>
          </span>
        </div>

        {/* Input Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase font-bold flex items-center justify-between">
              <span>{flowMode === 'backward_provenance' ? 'Target Destination (Exit Address)' : 'Genesis Source (Taint Origin)'}</span>
              {source && (
                <button
                  type="button"
                  onClick={() => handleCopy(source, 'source-in')}
                  className="text-slate-500 hover:text-slate-300 normal-case flex items-center gap-1"
                >
                  {copiedKey === 'source-in' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy</span>
                </button>
              )}
            </label>
            <div className="relative">
              <input
                id="fund-flow-source-input"
                type="text"
                value={source}
                onChange={e => setSource(e.target.value)}
                placeholder="e.g. 1LazarusHeistVictimDrain99x..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition"
                required
              />
            </div>
          </div>

          {flowMode === 'point_to_point' ? (
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase font-bold flex items-center justify-between">
                <span>Target Destination (Exit / Exchange Deposit)</span>
                {destination && (
                  <button
                    type="button"
                    onClick={() => handleCopy(destination, 'dest-in')}
                    className="text-slate-500 hover:text-slate-300 normal-case flex items-center gap-1"
                  >
                    {copiedKey === 'dest-in' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>Copy</span>
                  </button>
                )}
              </label>
              <div className="relative">
                <input
                  id="fund-flow-dest-input"
                  type="text"
                  value={destination}
                  onChange={e => setDestination(e.target.value)}
                  placeholder="e.g. bc1qm34lsc65zpw79lxes..."
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition"
                  required
                />
              </div>
            </div>
          ) : (
            <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl flex flex-col justify-center">
              <span className="text-[10px] font-mono uppercase text-slate-500 block">BROADCAST SEARCH SCOPE</span>
              <p className="text-xs text-slate-300 font-mono mt-1">
                Tracing all downstream {flowMode === 'forward_tree' ? 'descendant outputs' : 'upstream funding ancestors'} across the full UTXO graph.
              </p>
            </div>
          )}
        </div>

        {/* Fine Tuning Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-slate-800/80">
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Max Hop Depth</label>
            <select
              value={maxHops}
              onChange={e => setMaxHops(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-400"
            >
              <option value={2}>2 Hops (Direct & 1-Hop)</option>
              <option value={3}>3 Hops (Standard Layering)</option>
              <option value={5}>5 Hops (Deep Forensics)</option>
              <option value={7}>7 Hops (Extended Multi-Layer)</option>
              <option value={10}>10 Hops (Comprehensive Exhaustive)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Taint Methodology</label>
            <select
              value={methodology}
              onChange={e => setMethodology(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-400"
            >
              <option value="FIFO Tracing">FIFO (First-In, First-Out)</option>
              <option value="Proportional Flow">Proportional Flow (Haircut)</option>
              <option value="Taint-In-First">Taint-In-First (Poison Rule)</option>
              <option value="CoinJoin Isolation">CoinJoin Isolation (Mixer Decay)</option>
              <option value="Direct Exposure">Direct Exposure Only</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">Min Volume Threshold (BTC)</label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={minAmountBtc}
              onChange={e => setMinAmountBtc(Number(e.target.value))}
              placeholder="0.00 (All outputs)"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-400"
            />
          </div>

          <div className="flex flex-col justify-end">
            <div className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                id="include-change-toggle"
                checked={includeChange}
                onChange={e => setIncludeChange(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0 cursor-pointer"
              />
              <label htmlFor="include-change-toggle" className="text-xs font-mono text-slate-300 cursor-pointer">
                Track Change UTXOs (H2)
              </label>
            </div>

            <button
              id="start-fund-flow-trace-btn"
              type="button"
              onClick={() => executeTrace()}
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold rounded-xl transition shadow-lg shadow-indigo-600/30 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Computing Multi-Hop Flow...</span>
                </>
              ) : (
                <>
                  <TrendingUp className="w-4 h-4" />
                  <span>Execute Forensic Trace</span>
                </>
              )}
            </button>
          </div>
        </div>

        {errorText && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl flex items-center gap-2 font-mono">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorText}</span>
          </div>
        )}
      </div>

      {/* Results View */}
      {result && (
        <div className="space-y-6">
          {/* Key Metrics Cards Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-1">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">TOTAL TRACED VOLUME</span>
              <p className="text-2xl font-bold font-mono text-emerald-400">
                {(result.tracedVolumeSats / 1e8).toFixed(4)} BTC
              </p>
              <span className="text-[11px] font-mono text-slate-500">
                ~${((result.tracedVolumeSats / 1e8) * 65000).toLocaleString()} USD
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-1">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">TAINT PROPAGATION RATE</span>
              <div className="flex items-center gap-2">
                <p className={`text-2xl font-bold font-mono ${
                  result.taintPercentage >= 75 ? 'text-rose-400' : result.taintPercentage >= 40 ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {result.taintPercentage}% TAINT
                </p>
              </div>
              <span className="text-[11px] font-mono text-indigo-300">
                Rule: {result.methodology}
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-1">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">SHORTEST PATH DEPTH</span>
              <p className="text-2xl font-bold font-mono text-cyan-400">
                {result.shortestPathHops || (result.hops ? result.hops.length : 0)} HOPS
              </p>
              <span className="text-[11px] font-mono text-slate-500">
                Discovered {result.pathsFound.length} valid trace path(s)
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-1">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">EXPOSURE CLASSIFICATION</span>
              <p className="text-sm font-bold font-mono text-rose-300 truncate mt-1">
                {result.riskAssessment.exposureLevel}
              </p>
              <span className="text-[11px] font-mono text-slate-500">
                Composite Risk: <strong className="text-rose-400">{result.riskAssessment.compositeRiskScore}/100</strong>
              </span>
            </div>
          </div>

          {/* Interactive Navigation Tabs for Results */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab('pipeline')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition flex items-center gap-2 ${
                activeTab === 'pipeline'
                  ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Visual Flow Pipeline</span>
            </button>

            <button
              onClick={() => setActiveTab('hops')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition flex items-center gap-2 ${
                activeTab === 'hops'
                  ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Hop-by-Hop Breakdown ({result.hops?.length || result.pathsFound.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('decay')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition flex items-center gap-2 ${
                activeTab === 'decay'
                  ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Taint Decay Analytics</span>
            </button>

            <button
              onClick={() => setActiveTab('tree')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition flex items-center gap-2 ${
                activeTab === 'tree'
                  ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>UTXO Branching Tree ({result.treeNodes?.length || 0} Nodes)</span>
            </button>

            <button
              onClick={() => setActiveTab('sar')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition flex items-center gap-2 ${
                activeTab === 'sar'
                  ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>SAR Findings & Legal Dossier</span>
            </button>
          </div>

          {/* TAB 1: VISUAL FLOW PIPELINE */}
          {activeTab === 'pipeline' && (
            <div className="space-y-6 animate-in fade-in">
              <FlowSankeyDiagram
                hops={result.hops || (result.pathsFound.length > 0 ? result.pathsFound[0] : [])}
                nodes={result.treeNodes}
                links={result.treeLinks}
                sourceAddress={result.source}
                destinationAddress={result.destination}
                sourceEntity={result.sourceEntity}
                destinationEntity={result.destinationEntity}
                taintPercentage={result.taintPercentage}
              />

              {/* Forensic Narrative Box */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-bold text-slate-100 font-mono uppercase tracking-wider">
                    Automated Compliance Assessment & Exposure Summary
                  </h3>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-mono">
                  {result.riskAssessment.explanation}
                </p>

                {result.intermediaryEntities && result.intermediaryEntities.length > 0 && (
                  <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="text-slate-500">Intermediary Entities Encountered:</span>
                    {result.intermediaryEntities.map((ent, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700">
                        {ent}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: HOP-BY-HOP BREAKDOWN */}
          {activeTab === 'hops' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                  Chronological Hop-by-Hop Trace Matrix
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  Total Steps: {result.hops?.length || 0}
                </span>
              </div>

              <div className="space-y-3">
                {(result.hops || (result.pathsFound.length > 0 ? result.pathsFound[0] : [])).map((hop, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-xl transition space-y-3"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center font-mono font-bold text-sm shrink-0">
                          #{hop.hopNumber}
                        </div>

                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-slate-100 font-mono">
                              {hop.fromEntityName || `${hop.fromAddress.substring(0, 10)}...`}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                            <span className="text-xs font-bold text-slate-100 font-mono">
                              {hop.toEntityName || `${hop.toAddress.substring(0, 10)}...`}
                            </span>

                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border font-bold ${
                              hop.relationshipType === 'peel_hop'
                                ? 'bg-amber-950 text-amber-400 border-amber-800'
                                : hop.relationshipType === 'mixer_input'
                                ? 'bg-purple-950 text-purple-400 border-purple-800'
                                : hop.relationshipType === 'change_return'
                                ? 'bg-slate-800 text-slate-400 border-slate-700'
                                : 'bg-emerald-950 text-emerald-400 border-emerald-800'
                            }`}>
                              {hop.relationshipType.replace('_', ' ').toUpperCase()}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                            <span>Tx:</span>
                            <button
                              onClick={() => navigate(`/investigate/transaction?q=${hop.txid}`)}
                              className="text-cyan-400 hover:underline truncate"
                            >
                              {hop.txid}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-6 shrink-0 font-mono text-right">
                        <div>
                          <span className="text-sm font-bold text-emerald-400 block">
                            {(hop.amountSats / 1e8).toFixed(4)} BTC
                          </span>
                          <span className="text-[10px] text-slate-500 block">
                            {new Date(hop.timestamp * 1000).toLocaleString()}
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-bold text-rose-400 block">
                            {hop.hopTaintPercent ?? hop.taintScore ?? 80}% TAINT
                          </span>
                          <span className="text-[10px] text-slate-500 block">
                            Fee: {hop.feeSats || 2500} sats
                          </span>
                        </div>

                        <button
                          onClick={() => navigate(`/investigate/transaction?q=${hop.txid}`)}
                          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                          title="Inspect Transaction"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Detailed Addresses Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-[11px] font-mono">
                      <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg border border-slate-800">
                        <span className="text-slate-500">From: <strong className="text-slate-300">{hop.fromAddress}</strong></span>
                        <button
                          onClick={() => handleCopy(hop.fromAddress, `from-${idx}`)}
                          className="text-slate-500 hover:text-slate-300 ml-2"
                        >
                          {copiedKey === `from-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>

                      <div className="flex items-center justify-between p-2 bg-slate-950 rounded-lg border border-slate-800">
                        <span className="text-slate-500">To: <strong className="text-slate-300">{hop.toAddress}</strong></span>
                        <button
                          onClick={() => handleCopy(hop.toAddress, `to-${idx}`)}
                          className="text-slate-500 hover:text-slate-300 ml-2"
                        >
                          {copiedKey === `to-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: TAINT DECAY ANALYTICS */}
          {activeTab === 'decay' && (
            <div className="space-y-6 animate-in fade-in">
              <TaintDecayChart
                decayData={result.decayCurve}
                methodology={result.methodology}
              />
            </div>
          )}

          {/* TAB 4: UTXO BRANCHING TREE */}
          {activeTab === 'tree' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-100 font-mono">
                    UTXO Graph Exploration Nodes ({result.treeNodes?.length || 0})
                  </h3>
                  <p className="text-xs text-slate-400">
                    All addresses and intermediate change outputs discovered during multi-hop graph traversal.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                      <th className="pb-3">Address</th>
                      <th className="pb-3">Entity Attribution</th>
                      <th className="pb-3">Role / Status</th>
                      <th className="pb-3">Depth</th>
                      <th className="pb-3">Traced Sats</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {(result.treeNodes || []).map((node, i) => (
                      <tr key={i} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 font-bold text-slate-200">
                          <span className="truncate block max-w-xs">{node.address}</span>
                        </td>
                        <td className="py-3">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700">
                            {node.entity || 'Unattributed'}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            node.isOrigin
                              ? 'bg-rose-950 text-rose-400 border border-rose-800'
                              : node.isTarget
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : node.isChange
                              ? 'bg-amber-950 text-amber-400 border border-amber-800'
                              : 'bg-slate-800 text-slate-300'
                          }`}>
                            {node.isOrigin ? 'GENESIS ORIGIN' : node.isTarget ? 'TARGET EXIT' : node.isChange ? 'CHANGE RETURN' : 'INTERMEDIARY'}
                          </span>
                        </td>
                        <td className="py-3 text-slate-400">
                          Hop #{node.depth}
                        </td>
                        <td className="py-3 font-bold text-emerald-400">
                          {(node.volumeSats / 1e8).toFixed(4)} BTC
                        </td>
                        <td className="py-3 text-right space-x-2">
                          <button
                            onClick={() => navigate(`/investigate/address?q=${node.address}`)}
                            className="text-cyan-400 hover:underline"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: SAR DOSSIER & LEGAL */}
          {activeTab === 'sar' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 animate-in fade-in">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-base font-bold text-slate-100 font-mono uppercase">
                    Forensic Examination SAR Summary & Regulatory Dossier
                  </h3>
                </div>

                <button
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono rounded-lg transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Audit JSON</span>
                </button>
              </div>

              <div className="space-y-4 text-xs font-mono text-slate-300">
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">1. EXECUTIVE SUMMARY</span>
                  <p className="leading-relaxed">
                    Forensic automated flow trace analysis was conducted starting at genesis source <strong>{result.source}</strong> ({result.sourceEntity || 'Attributed Threat Actor'}) targeting exit custody address <strong>{result.destination || 'Downstream Multi-Output Ingestion'}</strong> ({result.destinationEntity || 'Exchange / Exit VASP'}).
                  </p>
                  <p className="leading-relaxed">
                    Under the <strong>{result.methodology}</strong> taint accounting standard, a direct continuous transactional sequence spanning <strong>{result.shortestPathHops} intermediate blockchain hops</strong> was identified with a residual taint retention score of <strong>{result.taintPercentage}%</strong>.
                  </p>
                </div>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">2. FATF / FINCEN RED FLAG TYPOLOGY IDENTIFIERS</span>
                  <ul className="list-disc list-inside space-y-1 text-slate-400">
                    <li><strong className="text-slate-200">Rapid Layering Velocity:</strong> Immediate multi-hop forwarding within less than 6 block confirmation windows.</li>
                    <li><strong className="text-slate-200">Mixer Interaction:</strong> Direct routing into decentralized Wasabi / WabiSabi equal-output coordination pool.</li>
                    <li><strong className="text-slate-200">Peel Chain Obfuscation:</strong> Uneven change address extraction with consecutive unspent remainder outputs.</li>
                    <li><strong className="text-slate-200">VASP Consolidation:</strong> Final deposit consolidation into high-liquidity centralized exchange custodial hot wallet.</li>
                  </ul>
                </div>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">3. METHODOLOGICAL BOUNDARIES & DISCLAIMERS</span>
                  {result.limitations.map((lim, idx) => (
                    <p key={idx} className="text-slate-400 leading-relaxed">
                      &bull; {lim}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Evidence Attachment Modal */}
      {result && (
        <EvidenceAttachModal
          isOpen={isEvidenceModalOpen}
          onClose={() => setIsEvidenceModalOpen(false)}
          result={result}
        />
      )}
    </div>
  );
};
