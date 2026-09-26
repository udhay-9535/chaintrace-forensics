import React from 'react';
import { X, Network, Split, Tag, AlertTriangle, ShieldCheck } from 'lucide-react';

interface HeuristicExplainModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab?: 'H1' | 'H2' | 'H3' | 'METHODOLOGY';
}

export const HeuristicExplainModal: React.FC<HeuristicExplainModalProps> = ({
  isOpen,
  onClose,
  activeTab = 'H1'
}) => {
  const [tab, setTab] = React.useState<'H1' | 'H2' | 'H3' | 'METHODOLOGY'>(activeTab);

  if (!isOpen) return null;

  return (
    <div
      id="heuristic-explain-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in"
    >
      <div
        id="heuristic-explain-modal"
        className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">Forensic Methodology & Heuristics</h3>
              <p className="text-xs text-slate-400">Scientific basis, mathematical models & legal limitations</p>
            </div>
          </div>
          <button
            id="close-heuristic-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-6">
          <button
            id="tab-h1-btn"
            onClick={() => setTab('H1')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              tab === 'H1'
                ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Network className="w-4 h-4" />
            H1: Multi-Input Clustering
          </button>
          <button
            id="tab-h2-btn"
            onClick={() => setTab('H2')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              tab === 'H2'
                ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Split className="w-4 h-4" />
            H2: Change Detection
          </button>
          <button
            id="tab-h3-btn"
            onClick={() => setTab('H3')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              tab === 'H3'
                ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Tag className="w-4 h-4" />
            H3: Known Entity Tagging
          </button>
          <button
            id="tab-methodology-btn"
            onClick={() => setTab('METHODOLOGY')}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              tab === 'METHODOLOGY'
                ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Disclaimers & Limits
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-300 leading-relaxed">
          {tab === 'H1' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
                <h4 className="text-sm font-semibold text-cyan-300 mb-2">H1 Multi-Input Co-Spending Heuristic</h4>
                <p>
                  If a Bitcoin transaction contains multiple inputs (UTXOs) with distinct addresses, all input addresses are presumed to be controlled by the same wallet entity. This is implemented via a <strong>Disjoint Set Union (Union-Find)</strong> graph reduction algorithm with path compression.
                </p>
              </div>

              <div className="space-y-2">
                <h5 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">Scientific Rationale</h5>
                <p>
                  Standard cryptocurrency wallet software (e.g. Bitcoin Core, Electrum, Trezor, Ledger) collects unspent outputs from its internal keypool when funding a transaction, signing all inputs simultaneously under a single private key database.
                </p>
              </div>

              <div className="p-3 bg-amber-950/40 border border-amber-500/30 rounded-lg flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-semibold text-amber-300 mb-1">CoinJoin Exclusion Protocol</h5>
                  <p className="text-amber-200/90 text-[11px]">
                    ChainTrace Forensics automatically checks for equal-output multi-party mixing protocols (Wasabi, Whirlpool, JoinMarket). Transactions matching CoinJoin distributions are excluded from H1 clustering to prevent false-positive address mergers.
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'H2' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
                <h4 className="text-sm font-semibold text-cyan-300 mb-2">H2 Change Address Detection Engine</h4>
                <p>
                  In a standard 2-output transaction (1 payment destination + 1 change return), the change output is identified by evaluating 5 independent heuristic signals:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <div className="font-semibold text-cyan-400 mb-1">1. Address Freshness (Weight: 35%)</div>
                  <p className="text-slate-400 text-[11px]">HD wallets generate fresh unspent public keys for change. Address reuse strongly indicates a destination payment.</p>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <div className="font-semibold text-cyan-400 mb-1">2. Value Remainder (Weight: 25%)</div>
                  <p className="text-slate-400 text-[11px]">If one output is a clean round number (e.g. 1.00000000 BTC), the irregular fractional output is the calculated change remainder.</p>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <div className="font-semibold text-cyan-400 mb-1">3. Script Template Matching (Weight: 25%)</div>
                  <p className="text-slate-400 text-[11px]">Change addresses inherit the exact same script format (P2PKH, P2SH, P2WPKH, P2TR) as the spending inputs.</p>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <div className="font-semibold text-cyan-400 mb-1">4. Output Position Heuristic (Weight: 10%)</div>
                  <p className="text-slate-400 text-[11px]">Legacy and deterministic indexing conventions frequently position change outputs at vout index 1.</p>
                </div>
              </div>
            </div>
          )}

          {tab === 'H3' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
                <h4 className="text-sm font-semibold text-cyan-300 mb-2">H3 Known Entity Attribution</h4>
                <p>
                  Cross-references on-chain addresses and clusters against verified commercial VASPs, mining pools, mixing protocols, and sanctioned threat actor repositories.
                </p>
              </div>

              <div className="space-y-2">
                <h5 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">Attribution Sources</h5>
                <ul className="list-disc pl-5 space-y-1 text-slate-400">
                  <li>Official Proof-of-Reserves cryptographically published by Tier-1 centralized exchanges.</li>
                  <li>U.S. Department of the Treasury OFAC Specially Designated Nationals (SDN) data feeds.</li>
                  <li>Coinbase generation scriptSig headers for proof-of-work mining pools.</li>
                  <li>BIP-70 commercial merchant certificates and public VASP settlement disclosures.</li>
                </ul>
              </div>
            </div>
          )}

          {tab === 'METHODOLOGY' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
                <h4 className="text-sm font-semibold text-amber-300 mb-2">Forensic Disclaimers & Limitations</h4>
                <p>
                  Heuristic inferences generated by ChainTrace Forensics represent calculated mathematical probabilities based on blockchain structure and known public data sources.
                </p>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
                <div className="font-semibold text-slate-200">Admissibility and Evidentiary Standard:</div>
                <p className="text-slate-400 text-[11px]">
                  Heuristic inferences do not constitute definitive legal proof of personal identity or criminal intent in isolation. In compliance with Federal Rules of Evidence and equivalent international standards, on-chain clustering must be substantiated with off-chain corroborating evidence (e.g. VASP KYC subpoenas, server IP logs, witness statements).
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <span className="text-[11px] font-mono text-slate-500">ChainTrace Forensics Framework v4.8</span>
          <button
            id="acknowledge-heuristic-modal-btn"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-slate-900 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
