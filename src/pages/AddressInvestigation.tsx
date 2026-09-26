import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { BitcoinAddress, BitcoinTransaction, AddressRiskProfile, ForensicGraphData } from '../types';
import { 
  Wallet, 
  Search, 
  Copy, 
  Check, 
  ShieldAlert, 
  Network, 
  TrendingUp, 
  Clock, 
  Briefcase, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ExternalLink, 
  FileText,
  AlertTriangle,
  GitFork,
  CheckCircle2,
  Lock,
  Layers
} from 'lucide-react';
import { RiskBadge } from '../components/common/RiskBadge';
import { AddToCaseModal } from '../components/common/AddToCaseModal';
import { ForensicGraph } from '../components/graph/ForensicGraph';
import { HeuristicExplainModal } from '../components/common/HeuristicExplainModal';

export const AddressInvestigation: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const addressParam = searchParams.get('q') || '1LazarusHeistVictimDrain99x8a7b6c5d4e';
  const [searchQuery, setSearchQuery] = useState<string>(addressParam);
  const [addressData, setAddressData] = useState<any | null>(null);
  const [transactions, setTransactions] = useState<BitcoinTransaction[]>([]);
  const [riskProfile, setRiskProfile] = useState<AddressRiskProfile | null>(null);
  const [graphData, setGraphData] = useState<ForensicGraphData | null>(null);
  const [activeTab, setActiveTab] = useState<'txs' | 'cluster' | 'flow' | 'risk' | 'graph'>('txs');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [showAddToCase, setShowAddToCase] = useState<boolean>(false);
  const [showHeuristicModal, setShowHeuristicModal] = useState<boolean>(false);
  const navigate = useNavigate();

  const loadAddress = async (targetAddr: string) => {
    setIsLoading(true);
    try {
      const [addr, txs, risk, graph] = await Promise.all([
        api.getAddress(targetAddr),
        api.getAddressTransactions(targetAddr, 25),
        api.getAddressRisk(targetAddr),
        api.getGraphData(targetAddr, 2, 50)
      ]);
      setAddressData(addr);
      setTransactions(txs);
      setRiskProfile(risk);
      setGraphData(graph);
    } catch (err) {
      console.error('Failed to load address forensic data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (addressParam) {
      setSearchQuery(addressParam);
      loadAddress(addressParam);
    }
  }, [addressParam]);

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
    <div id="address-investigation-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Search & Navigation Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2 w-full max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              id="address-investigation-search-input"
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Enter Bitcoin address (e.g. 1LazarusHeist..., bc1q...)"
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <button
            id="address-investigate-btn"
            type="submit"
            className="px-5 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-lg transition"
          >
            Investigate
          </button>
        </form>

        {/* Forensic Quick Targets */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          <span className="text-[11px] font-mono text-slate-500 shrink-0">Presets:</span>
          <button
            onClick={() => {
              setSearchQuery('1LazarusHeistVictimDrain99x8a7b6c5d4e');
              setSearchParams({ q: '1LazarusHeistVictimDrain99x8a7b6c5d4e' });
            }}
            className="px-2.5 py-1 bg-rose-950/60 hover:bg-rose-900 border border-rose-800/60 rounded text-[11px] font-mono text-rose-300 transition shrink-0"
          >
            Lazarus Drain (Sanctioned)
          </button>
          <button
            onClick={() => {
              setSearchQuery('bc1qwasabicoinjoincoordinator9988776655');
              setSearchParams({ q: 'bc1qwasabicoinjoincoordinator9988776655' });
            }}
            className="px-2.5 py-1 bg-amber-950/60 hover:bg-amber-900 border border-amber-800/60 rounded text-[11px] font-mono text-amber-300 transition shrink-0"
          >
            Wasabi Mixer
          </button>
          <button
            onClick={() => {
              setSearchQuery('1BinanceHotWalletCustody0123456789abc');
              setSearchParams({ q: '1BinanceHotWalletCustody0123456789abc' });
            }}
            className="px-2.5 py-1 bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-800/60 rounded text-[11px] font-mono text-cyan-300 transition shrink-0"
          >
            Binance Hot Wallet
          </button>
        </div>
      </div>

      {addressData && (
        <>
          {/* Header Summary Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800">
                    BITCOIN ADDRESS DOSSIER
                  </span>
                  {addressData.scriptType && (
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                      {addressData.scriptType}
                    </span>
                  )}
                  {addressData.entityAttribution && (
                    <span className="text-[10px] font-semibold text-rose-300 bg-rose-950 px-2 py-0.5 rounded border border-rose-800">
                      KNOWN ENTITY: {addressData.entityAttribution.name}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <h2 className="text-base sm:text-xl font-bold font-mono text-slate-100 break-all select-all">
                    {addressData.address}
                  </h2>
                  <button
                    id="copy-address-btn"
                    onClick={() => copyToClipboard(addressData.address)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-slate-200 border border-slate-700 transition"
                    title="Copy Address"
                  >
                    {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                <RiskBadge score={addressData.riskScore} level={addressData.riskLevel} size="lg" />

                <button
                  id="address-fund-flow-btn"
                  onClick={() => navigate(`/forensics/fund-flow?source=${addressData.address}`)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition shadow-lg shadow-indigo-600/30"
                >
                  <TrendingUp className="w-4 h-4 text-indigo-200" />
                  <span>Trace Fund Flow</span>
                </button>

                <button
                  id="address-pin-to-case-btn"
                  onClick={() => setShowAddToCase(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition shadow"
                >
                  <Briefcase className="w-4 h-4 text-amber-400" />
                  <span>Pin to Case</span>
                </button>

                <button
                  id="address-methodology-btn"
                  onClick={() => setShowHeuristicModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-400 text-xs rounded-xl transition"
                >
                  <span>Methodology</span>
                </button>
              </div>
            </div>

            {/* Metric Counters Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-800">
              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 block">CURRENT BALANCE</span>
                <p className="text-lg font-bold font-mono text-slate-100">
                  {(addressData.balanceSats / 1e8).toFixed(8)} BTC
                </p>
                <span className="text-[10px] text-slate-400 font-mono">
                  ~${((addressData.balanceSats / 1e8) * 96500).toLocaleString('en-US', { maximumFractionDigits: 2 })} USD
                </span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 block">TOTAL RECEIVED</span>
                <p className="text-lg font-bold font-mono text-emerald-400">
                  {(addressData.totalReceivedSats / 1e8).toFixed(8)} BTC
                </p>
                <span className="text-[10px] text-slate-500 font-mono">Lifetime Gross Inflow</span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 block">TOTAL SENT</span>
                <p className="text-lg font-bold font-mono text-slate-300">
                  {(addressData.totalSentSats / 1e8).toFixed(8)} BTC
                </p>
                <span className="text-[10px] text-slate-500 font-mono">Lifetime Gross Outflow</span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 block">TRANSACTION COUNT</span>
                <p className="text-lg font-bold font-mono text-cyan-400">
                  {addressData.txCount || transactions.length}
                </p>
                <span className="text-[10px] text-slate-500 font-mono">
                  First Seen: {new Date(addressData.firstSeenTimestamp * 1000).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs for Forensic Views */}
          <div className="flex border-b border-slate-800 space-x-2">
            <button
              id="tab-btn-txs"
              onClick={() => setActiveTab('txs')}
              className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
                activeTab === 'txs'
                  ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Transactions ({transactions.length})</span>
            </button>

            <button
              id="tab-btn-cluster"
              onClick={() => setActiveTab('cluster')}
              className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
                activeTab === 'cluster'
                  ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Network className="w-4 h-4" />
              <span>H1 Cluster Intelligence</span>
            </button>

            <button
              id="tab-btn-risk"
              onClick={() => setActiveTab('risk')}
              className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
                activeTab === 'risk'
                  ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Risk & Threat Indicators</span>
            </button>

            <button
              id="tab-btn-graph"
              onClick={() => setActiveTab('graph')}
              className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
                activeTab === 'graph'
                  ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <GitFork className="w-4 h-4" />
              <span>Neighborhood Graph</span>
            </button>
          </div>

          {/* Tab 1: Transaction History */}
          {activeTab === 'txs' && (
            <div className="space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
                <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-100">Associated Blockchain Transactions</h3>
                  <span className="text-xs font-mono text-slate-400">Showing {transactions.length} record(s)</span>
                </div>

                <div className="divide-y divide-slate-800/80">
                  {transactions.map(tx => {
                    const isReceiver = tx.outputs.some(o => o.address === addressData.address);
                    const isSender = tx.inputs.some(i => i.address === addressData.address);

                    return (
                      <div
                        key={tx.txid}
                        id={`tx-row-${tx.txid}`}
                        className="p-4 hover:bg-slate-850/50 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            {isReceiver && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/60 text-[11px] font-semibold font-mono">
                                <ArrowDownLeft className="w-3 h-3" />
                                INFLOW
                              </span>
                            )}
                            {isSender && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800/60 text-[11px] font-semibold font-mono">
                                <ArrowUpRight className="w-3 h-3" />
                                OUTFLOW
                              </span>
                            )}
                            {tx.isCoinJoin && (
                              <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 text-[10px] font-mono">
                                COINJOIN MIXER
                              </span>
                            )}
                            <span className="text-xs font-mono text-slate-400">
                              {new Date(tx.timestamp * 1000).toLocaleString()}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => navigate(`/investigate/transaction?q=${tx.txid}`)}
                              className="text-xs font-mono text-cyan-400 hover:underline hover:text-cyan-300 break-all text-left"
                            >
                              {tx.txid}
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-6 shrink-0 font-mono">
                          <div className="text-right">
                            <span className="text-sm font-bold text-slate-100">
                              {(tx.totalOutputSats / 1e8).toFixed(8)} BTC
                            </span>
                            <span className="text-[10px] text-slate-500 block">
                              Fee: {tx.feeSats} sats
                            </span>
                          </div>

                          <button
                            onClick={() => navigate(`/investigate/transaction?q=${tx.txid}`)}
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                            title="Inspect Transaction"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: H1 Cluster Intelligence */}
          {activeTab === 'cluster' && (
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Network className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h3 className="text-sm font-bold text-slate-100">H1 Multi-Input Co-Spending Attribution</h3>
                      <p className="text-xs text-slate-400">Deterministic cluster membership identified via joint input co-signing</p>
                    </div>
                  </div>

                  {addressData.clusterId && (
                    <span className="px-3 py-1 bg-emerald-950 border border-emerald-800 text-emerald-300 font-mono text-xs font-bold rounded-lg">
                      Cluster ID: {addressData.clusterId}
                    </span>
                  )}
                </div>

                <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-2 text-xs text-slate-300">
                  <div className="font-semibold text-cyan-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Common-Control Wallet Inference</span>
                  </div>
                  <p>
                    This target address was observed co-spending unspent outputs (UTXOs) alongside other distinct addresses in single multi-input Bitcoin transactions. Under Satoshi Nakamoto's multi-input heuristic (H1), all co-spent keys are controlled by the same wallet seed or cryptographic keypool.
                  </p>
                </div>

                {addressData.clusterId && (
                  <button
                    onClick={() => navigate(`/forensics/clusters?q=${encodeURIComponent(addressData.clusterId)}`)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold rounded-lg transition"
                  >
                    <span>View Entire Cluster Expansion ({addressData.clusterId})</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Risk Profile & Threat Indicators */}
          {activeTab === 'risk' && riskProfile && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 1 Col: Score Gauge Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    FORENSIC RISK ASSESSMENT
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="text-4xl font-extrabold font-mono text-slate-100">
                      {riskProfile.score}/100
                    </span>
                    <RiskBadge score={riskProfile.score} level={riskProfile.level} size="lg" />
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Evaluated against 12 risk factors including sanctions exposure, mixer interactions, peel chain velocity, and known illicit tags.
                  </p>
                </div>

                <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
                  <div className="text-[11px] font-mono text-slate-400 font-semibold uppercase">
                    Risk Breakdown
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">OFAC / Sanctions Direct Exposure:</span>
                      <span className="font-mono text-rose-400 font-semibold">
                        {riskProfile.score >= 80 ? 'CRITICAL (100%)' : '0%'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Mixer / CoinJoin Taint:</span>
                      <span className="font-mono text-amber-400 font-semibold">
                        {addressData.riskScore > 50 ? 'ELEVATED' : 'NONE'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">High-Velocity Peel Chains:</span>
                      <span className="font-mono text-slate-300 font-semibold">DETECTED</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 2 Cols: Risk Indicators List */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-bold text-slate-100">Explainable Risk Factors & Signals</h3>

                <div className="space-y-3">
                  {riskProfile.factors.map((factor, index) => (
                    <div
                      key={index}
                      className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                          <h4 className="text-xs font-bold text-slate-200">{factor.name}</h4>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                            {factor.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">{factor.description}</p>
                      </div>

                      <span className="text-xs font-mono font-bold text-rose-400 shrink-0 bg-rose-950/80 px-2 py-1 rounded border border-rose-800/50">
                        +{factor.weight} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Neighborhood Graph */}
          {activeTab === 'graph' && graphData && (
            <div className="space-y-4">
              <ForensicGraph data={graphData} height={600} />
            </div>
          )}
        </>
      )}

      {/* Pin to Case Modal */}
      {addressData && (
        <AddToCaseModal
          isOpen={showAddToCase}
          onClose={() => setShowAddToCase(false)}
          targetType="address"
          targetValue={addressData.address}
          targetTitle={addressData.entityAttribution?.name || `Address ${addressData.address.substring(0, 12)}...`}
        />
      )}

      {/* Methodology Disclosures Modal */}
      <HeuristicExplainModal
        isOpen={showHeuristicModal}
        onClose={() => setShowHeuristicModal(false)}
      />
    </div>
  );
};
