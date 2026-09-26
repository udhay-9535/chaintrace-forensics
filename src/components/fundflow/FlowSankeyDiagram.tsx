import React, { useState } from 'react';
import { FundFlowHop, FundFlowNode, FundFlowLink } from '../../types';
import { ArrowRight, ShieldAlert, Sparkles, ExternalLink, Info, Copy, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface FlowSankeyDiagramProps {
  hops: FundFlowHop[];
  nodes?: FundFlowNode[];
  links?: FundFlowLink[];
  sourceAddress: string;
  destinationAddress?: string;
  sourceEntity?: string;
  destinationEntity?: string;
  taintPercentage: number;
}

export const FlowSankeyDiagram: React.FC<FlowSankeyDiagramProps> = ({
  hops,
  sourceAddress,
  destinationAddress,
  sourceEntity,
  destinationEntity,
  taintPercentage
}) => {
  const navigate = useNavigate();
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [selectedHopIndex, setSelectedHopIndex] = useState<number | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  if (!hops || hops.length === 0) {
    return (
      <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-8 text-center text-slate-400">
        <p className="text-sm font-mono">No connected flow paths discovered for visualization.</p>
      </div>
    );
  }

  // Create a structured chain of unique hops
  const hopSteps = hops.map((h, i) => ({
    hopNumber: h.hopNumber || i + 1,
    txid: h.txid,
    from: h.fromAddress,
    to: h.toAddress,
    fromEntity: h.fromEntityName || (i === 0 ? sourceEntity : undefined),
    toEntity: h.toEntityName || (i === hops.length - 1 ? destinationEntity : undefined),
    amountBtc: h.amountSats / 1e8,
    amountUsd: (h.amountSats / 1e8) * 65000,
    feeSats: h.feeSats || 2500,
    taintPercent: h.hopTaintPercent ?? h.taintScore ?? Math.max(15, 100 - i * 15),
    isChange: h.isChange,
    relationshipType: h.relationshipType,
    exposureType: h.exposureType,
    timestamp: h.timestamp,
    blockHeight: h.blockHeight
  }));

  const getTaintColorClass = (taint: number) => {
    if (taint >= 85) return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    if (taint >= 60) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    if (taint >= 30) return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
    return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  };

  const getTaintGlow = (taint: number) => {
    if (taint >= 85) return 'rgba(244, 63, 94, 0.4)';
    if (taint >= 60) return 'rgba(245, 158, 11, 0.4)';
    if (taint >= 30) return 'rgba(234, 179, 8, 0.4)';
    return 'rgba(16, 185, 129, 0.4)';
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800">
              PIPELINE FLOW GRAPH
            </span>
            <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950/70 px-2 py-0.5 rounded border border-indigo-800">
              {hopSteps.length} HOPS IN SEQUENCE
            </span>
          </div>
          <h3 className="text-base font-bold text-slate-100 mt-1">Interactive UTXO Flow & Taint Path</h3>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
            <span className="text-slate-400">&ge;85% Taint</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <span className="text-slate-400">60-84%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-slate-400">&lt;30%</span>
          </div>
        </div>
      </div>

      {/* Horizontal Flow Pipeline */}
      <div className="overflow-x-auto pb-4 pt-2">
        <div className="min-w-[840px] flex items-center justify-between gap-3">
          {/* Origin Node */}
          <div className="w-56 shrink-0 bg-slate-950 border-2 border-rose-500/40 rounded-2xl p-4 shadow-lg shadow-rose-950/20 hover:border-rose-400 transition space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-800 font-bold">
                GENESIS ORIGIN
              </span>
              <span className="text-[10px] font-mono text-rose-400 font-bold">100% TAINT</span>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-100 truncate" title={sourceEntity || 'Attributed Origin'}>
                {sourceEntity || 'Illicit Source Cluster'}
              </p>
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 bg-slate-900/90 px-2 py-1 rounded-lg border border-slate-800">
                <span className="truncate">{sourceAddress.substring(0, 10)}...{sourceAddress.substring(sourceAddress.length - 4)}</span>
                <button
                  onClick={() => handleCopy(sourceAddress, 'source')}
                  className="text-slate-500 hover:text-slate-200 transition ml-1"
                  title="Copy address"
                >
                  {copiedText === 'source' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-500">Initial Outflow:</span>
              <span className="text-emerald-400 font-bold">{hopSteps[0]?.amountBtc.toFixed(4) || '4.8500'} BTC</span>
            </div>
          </div>

          {/* Flow Steps / Connectors */}
          {hopSteps.map((step, idx) => (
            <React.Fragment key={idx}>
              {/* Connector Link */}
              <div className="flex-1 flex flex-col items-center justify-center min-w-[70px] px-1 relative">
                <div className="text-[10px] font-mono text-cyan-400 font-bold mb-1 flex items-center gap-1">
                  <span>Hop #{step.hopNumber}</span>
                </div>
                
                <div className="w-full relative flex items-center justify-center">
                  <div 
                    className="w-full h-1.5 rounded-full"
                    style={{
                      backgroundColor: getTaintGlow(step.taintPercent),
                      boxShadow: `0 0 10px ${getTaintGlow(step.taintPercent)}`
                    }}
                  />
                  <div className="absolute top-1/2 -translate-y-1/2 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-slate-200 rotate-45" />
                </div>

                <span className="text-[10px] font-mono text-slate-400 mt-1 font-bold">
                  {step.amountBtc.toFixed(2)} BTC
                </span>
              </div>

              {/* Hop Node */}
              <div 
                onClick={() => setSelectedHopIndex(selectedHopIndex === idx ? null : idx)}
                className={`w-60 shrink-0 bg-slate-950 border rounded-2xl p-4 shadow-lg transition cursor-pointer ${
                  selectedHopIndex === idx 
                    ? 'border-cyan-400 ring-2 ring-cyan-500/30' 
                    : idx === hopSteps.length - 1
                    ? 'border-emerald-500/40 hover:border-emerald-400'
                    : 'border-slate-800 hover:border-slate-700'
                } space-y-2`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border font-bold ${
                    idx === hopSteps.length - 1
                      ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                      : 'bg-indigo-950 text-indigo-300 border-indigo-800'
                  }`}>
                    {idx === hopSteps.length - 1 ? 'TARGET DESTINATION' : step.relationshipType.replace('_', ' ').toUpperCase()}
                  </span>

                  <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${getTaintColorClass(step.taintPercent)}`}>
                    {step.taintPercent}% TAINT
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-100 truncate" title={step.toEntity || 'Intermediary Address'}>
                    {step.toEntity || (idx === hopSteps.length - 1 ? destinationEntity : 'Unattributed Hop Address')}
                  </p>

                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 bg-slate-900/90 px-2 py-1 rounded-lg border border-slate-800">
                    <span className="truncate">{step.to.substring(0, 10)}...{step.to.substring(step.to.length - 4)}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(step.to, `hop-${idx}`);
                      }}
                      className="text-slate-500 hover:text-slate-200 transition ml-1"
                      title="Copy address"
                    >
                      {copiedText === `hop-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-500">Traced:</span>
                  <span className="text-slate-100 font-bold">{step.amountBtc.toFixed(4)} BTC</span>
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Selected Hop Detail Inspector (Drawer) */}
      {selectedHopIndex !== null && hopSteps[selectedHopIndex] && (
        <div className="bg-slate-950 border border-cyan-500/30 rounded-xl p-5 space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <h4 className="text-xs font-mono font-bold uppercase text-cyan-400">
                Detailed Hop #{hopSteps[selectedHopIndex].hopNumber} Telemetry
              </h4>
            </div>

            <button
              onClick={() => setSelectedHopIndex(null)}
              className="text-xs text-slate-500 hover:text-slate-300 font-mono"
            >
              Close Details [X]
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
              <span className="text-slate-500 text-[10px] block">TRANSACTION HASH</span>
              <button
                onClick={() => navigate(`/investigate/transaction?q=${hopSteps[selectedHopIndex].txid}`)}
                className="text-cyan-400 hover:underline font-bold truncate block w-full text-left mt-0.5"
              >
                {hopSteps[selectedHopIndex].txid.substring(0, 16)}...
              </button>
            </div>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
              <span className="text-slate-500 text-[10px] block">OUTPUT VALUE / FIAT</span>
              <p className="text-emerald-400 font-bold mt-0.5">
                {hopSteps[selectedHopIndex].amountBtc.toFixed(4)} BTC (${hopSteps[selectedHopIndex].amountUsd.toLocaleString()})
              </p>
            </div>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
              <span className="text-slate-500 text-[10px] block">EXPOSURE CLASSIFICATION</span>
              <p className="text-indigo-300 font-bold mt-0.5">
                {hopSteps[selectedHopIndex].exposureType}
              </p>
            </div>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
              <span className="text-slate-500 text-[10px] block">MINER FEE & TIME</span>
              <p className="text-slate-200 font-bold mt-0.5">
                {hopSteps[selectedHopIndex].feeSats} sats &bull; {new Date(hopSteps[selectedHopIndex].timestamp * 1000).toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
            <span className="text-slate-400">
              Entity Nexus: <strong className="text-slate-200">{hopSteps[selectedHopIndex].fromEntity || 'Unknown'} &rarr; {hopSteps[selectedHopIndex].toEntity || 'Unknown'}</strong>
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/investigate/transaction?q=${hopSteps[selectedHopIndex].txid}`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg font-mono transition"
              >
                <span>Inspect Full Tx</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => navigate(`/forensics/graph?q=${hopSteps[selectedHopIndex].to}`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 rounded-lg font-mono transition border border-indigo-500/30"
              >
                <span>Explore In Graph</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
