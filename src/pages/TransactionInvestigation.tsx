import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { BitcoinTransaction, ForensicGraphData } from '../types';
import { 
  Hash, 
  Search, 
  Copy, 
  Check, 
  ArrowRight, 
  Briefcase, 
  ExternalLink, 
  ShieldAlert, 
  Split, 
  Network, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  Layers,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { RiskBadge } from '../components/common/RiskBadge';
import { AddToCaseModal } from '../components/common/AddToCaseModal';
import { HeuristicExplainModal } from '../components/common/HeuristicExplainModal';

export const TransactionInvestigation: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const txidParam = searchParams.get('q') || 'e8c3b7a1f9e2d4c6b8a0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4';
  const [searchQuery, setSearchQuery] = useState<string>(txidParam);
  const [txData, setTxData] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [showAddToCase, setShowAddToCase] = useState<boolean>(false);
  const [showHeuristicModal, setShowHeuristicModal] = useState<boolean>(false);
  const navigate = useNavigate();

  const loadTx = async (targetTxid: string) => {
    setIsLoading(true);
    try {
      const data = await api.getTransaction(targetTxid);
      setTxData(data);
    } catch (err) {
      console.error('Failed to load transaction data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (txidParam) {
      setSearchQuery(txidParam);
      loadTx(txidParam);
    }
  }, [txidParam]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchParams({ q: searchQuery.trim() });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div id="transaction-investigation-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Search Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2 w-full max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              id="transaction-search-input"
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Enter 64-character Bitcoin transaction hash (TxID)..."
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <button
            id="transaction-investigate-btn"
            type="submit"
            className="px-5 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-lg transition"
          >
            Inspect Tx
          </button>
        </form>

        {/* Preset Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          <span className="text-[11px] font-mono text-slate-500 shrink-0">Presets:</span>
          <button
            onClick={() => {
              setSearchQuery('e8c3b7a1f9e2d4c6b8a0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4');
              setSearchParams({ q: 'e8c3b7a1f9e2d4c6b8a0f2e4d6c8b0a2f4e6d8c0b2a4f6e8d0c2b4a6f8e0d2c4' });
            }}
            className="px-2.5 py-1 bg-rose-950/60 hover:bg-rose-900 border border-rose-800/60 rounded text-[11px] font-mono text-rose-300 transition shrink-0"
          >
            Lazarus Genesis Drain
          </button>
          <button
            onClick={() => {
              setSearchQuery('4c7b2a9f1e8d6c4b2a0f8e6d4c2b0a8f6e4d2c0b8a6f4e2d0c8b6a4f2e0d8c6b');
              setSearchParams({ q: '4c7b2a9f1e8d6c4b2a0f8e6d4c2b0a8f6e4d2c0b8a6f4e2d0c8b6a4f2e0d8c6b' });
            }}
            className="px-2.5 py-1 bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-800/60 rounded text-[11px] font-mono text-cyan-300 transition shrink-0"
          >
            Peel Chain Hop (4.0 BTC)
          </button>
        </div>
      </div>

      {txData && (
        <>
          {/* Header Summary Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-purple-400 bg-purple-950/70 px-2 py-0.5 rounded border border-purple-800">
                    BITCOIN TRANSACTION INSPECTION
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                    {txData.confirmations || 6}+ CONFIRMATIONS
                  </span>
                  {txData.isCoinJoin && (
                    <span className="text-[10px] font-mono text-rose-300 bg-rose-950 px-2 py-0.5 rounded border border-rose-800">
                      COINJOIN DETECTED
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <h2 className="text-base sm:text-lg font-bold font-mono text-slate-100 break-all select-all">
                    {txData.txid}
                  </h2>
                  <button
                    id="copy-txid-btn"
                    onClick={() => copyToClipboard(txData.txid)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-slate-200 border border-slate-700 transition"
                    title="Copy TxID"
                  >
                    {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  id="tx-fund-flow-btn"
                  onClick={() => {
                    const src = txData.inputs[0]?.address || '';
                    const dest = txData.outputs[0]?.address || '';
                    navigate(`/forensics/fund-flow?source=${src}&dest=${dest}`);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition shadow-lg shadow-indigo-600/30"
                >
                  <TrendingUp className="w-4 h-4 text-indigo-200" />
                  <span>Trace Fund Flow</span>
                </button>

                <button
                  id="tx-pin-to-case-btn"
                  onClick={() => setShowAddToCase(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition shadow"
                >
                  <Briefcase className="w-4 h-4 text-amber-400" />
                  <span>Pin to Case</span>
                </button>

                <button
                  id="tx-view-graph-btn"
                  onClick={() => navigate(`/forensics/graph?q=${txData.txid}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-xl transition shadow"
                >
                  <span>Graph View</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Metrics Counters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-800">
              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 block">TOTAL TRANSFERRED</span>
                <p className="text-lg font-bold font-mono text-slate-100">
                  {(txData.totalOutputSats / 1e8).toFixed(8)} BTC
                </p>
                <span className="text-[10px] text-slate-400 font-mono">
                  ~${((txData.totalOutputSats / 1e8) * 96500).toLocaleString('en-US', { maximumFractionDigits: 2 })} USD
                </span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 block">MINER TRANSACTION FEE</span>
                <p className="text-lg font-bold font-mono text-amber-400">
                  {txData.feeSats} sats
                </p>
                <span className="text-[10px] text-slate-500 font-mono">
                  {txData.sizeVb ? `${(txData.feeSats / txData.sizeVb).toFixed(1)} sat/vB` : 'Standard Priority'}
                </span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 block">BLOCK HEIGHT</span>
                <p className="text-lg font-bold font-mono text-cyan-400">
                  #{txData.blockHeight}
                </p>
                <button
                  onClick={() => navigate(`/investigate/block?q=${txData.blockHeight}`)}
                  className="text-[10px] text-cyan-500 hover:underline font-mono"
                >
                  View Block #{txData.blockHeight}
                </button>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 block">TIMESTAMP</span>
                <p className="text-xs font-mono font-bold text-slate-200 mt-1">
                  {new Date(txData.timestamp * 1000).toLocaleString()}
                </p>
                <span className="text-[10px] text-slate-500 font-mono">UTC Recorded</span>
              </div>
            </div>
          </div>

          {/* Forensic Heuristics Analysis Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Automated Forensic Heuristics Analysis</h3>
                  <p className="text-xs text-slate-400">Multi-input clustering (H1) and change address identification (H2)</p>
                </div>
              </div>
              <button
                onClick={() => setShowHeuristicModal(true)}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-mono"
              >
                View Scientific Methodology
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* H1 Analysis */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <Network className="w-4 h-4" />
                    H1: Multi-Input Co-Spending
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                    {txData.inputs.length > 1 ? 'ACTIVE MERGE' : 'SINGLE INPUT'}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  {txData.inputs.length > 1
                    ? `Observed ${txData.inputs.length} distinct input UTXOs co-signed simultaneously. All input addresses have been merged into common-control Cluster #${txData.inputs[0].clusterId || 'CL-01'}.`
                    : 'Transaction utilizes a single input. Multi-input clustering heuristic is not triggered for this single UTXO.'}
                </p>
              </div>

              {/* H2 Analysis */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Split className="w-4 h-4" />
                    H2: Change Address Detection
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                    {txData.h2Analysis?.identifiedChangeAddress ? 'CHANGE IDENTIFIED' : 'ANALYZED'}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  {txData.h2Analysis?.identifiedChangeAddress ? (
                    <span>
                      Detected change return address: <span className="font-mono text-amber-300">{txData.h2Analysis.identifiedChangeAddress.substring(0, 16)}...</span> with <strong>{txData.h2Analysis.confidence} confidence ({txData.h2Analysis.confidenceScore}%)</strong>.
                    </span>
                  ) : (
                    'Evaluated output values, address freshness, and script template match.'
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Dual Flow (Inputs vs Outputs) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Inputs Panel (Vin) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  <h3 className="text-sm font-bold text-slate-100">
                    Inputs ({txData.inputs.length})
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  {(txData.totalInputSats ? txData.totalInputSats / 1e8 : txData.totalOutputSats / 1e8).toFixed(8)} BTC
                </span>
              </div>

              <div className="divide-y divide-slate-800/60">
                {txData.inputs.map((inp: any, idx: number) => (
                  <div key={idx} className="p-4 hover:bg-slate-850/50 transition space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-purple-400 bg-purple-950 px-2 py-0.5 rounded border border-purple-800">
                        VIN #{inp.vinIndex !== undefined ? inp.vinIndex : idx}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-100">
                        {(inp.valueSats / 1e8).toFixed(8)} BTC
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-slate-500 block mb-0.5">SOURCE ADDRESS</span>
                      <button
                        onClick={() => navigate(`/investigate/address?q=${encodeURIComponent(inp.address)}`)}
                        className="text-xs font-mono text-cyan-400 hover:underline hover:text-cyan-300 break-all text-left"
                      >
                        {inp.address}
                      </button>
                    </div>

                    {inp.prevTxid && (
                      <div className="text-[11px] font-mono text-slate-400">
                        Outpoint: {inp.prevTxid.substring(0, 16)}...:{inp.prevVout}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Outputs Panel (Vout) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                  <h3 className="text-sm font-bold text-slate-100">
                    Outputs ({txData.outputs.length})
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  {(txData.totalOutputSats / 1e8).toFixed(8)} BTC
                </span>
              </div>

              <div className="divide-y divide-slate-800/60">
                {txData.outputs.map((out: any, idx: number) => {
                  const isChange = txData.h2Analysis?.identifiedChangeAddress === out.address;

                  return (
                    <div key={idx} className="p-4 hover:bg-slate-850/50 transition space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                            VOUT #{out.voutIndex !== undefined ? out.voutIndex : idx}
                          </span>
                          {isChange && (
                            <span className="text-[10px] font-mono font-bold text-amber-300 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                              H2 CHANGE RETURN
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-100">
                          {(out.valueSats / 1e8).toFixed(8)} BTC
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-mono text-slate-500 block mb-0.5">DESTINATION ADDRESS</span>
                        <button
                          onClick={() => navigate(`/investigate/address?q=${encodeURIComponent(out.address)}`)}
                          className="text-xs font-mono text-cyan-400 hover:underline hover:text-cyan-300 break-all text-left"
                        >
                          {out.address}
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>Script: {out.scriptType || 'P2WPKH'}</span>
                        <span className={out.isSpent ? 'text-slate-400' : 'text-emerald-400'}>
                          {out.isSpent ? 'Spent Output' : 'Unspent (UTXO)'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Add To Case Modal */}
      {txData && (
        <AddToCaseModal
          isOpen={showAddToCase}
          onClose={() => setShowAddToCase(false)}
          targetType="transaction"
          targetValue={txData.txid}
          targetTitle={`Transaction ${txData.txid.substring(0, 12)}... (${(txData.totalOutputSats / 1e8).toFixed(4)} BTC)`}
        />
      )}

      {/* Methodology Modal */}
      <HeuristicExplainModal
        isOpen={showHeuristicModal}
        onClose={() => setShowHeuristicModal(false)}
      />
    </div>
  );
};
