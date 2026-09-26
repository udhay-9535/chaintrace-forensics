import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { BitcoinTransaction } from '../types';
import { Clock, Search, ArrowUpRight, ArrowDownLeft, ExternalLink, Calendar, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const TimelinePage: React.FC = () => {
  const [transactions, setTransactions] = useState<BitcoinTransaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadTxList = async () => {
      setIsLoading(true);
      try {
        const data = await api.getTransactions();
        setTransactions(data.sort((a, b) => b.timestamp - a.timestamp));
      } catch (err) {
        console.error('Failed to load timeline txs:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadTxList();
  }, []);

  return (
    <div id="timeline-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-teal-400 bg-teal-950/70 px-2 py-0.5 rounded border border-teal-800">
            CHRONOLOGICAL EVENT LOG
          </span>
          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
            BLOCKCHAIN FORENSIC TIMELINE
          </span>
        </div>
        <h1 className="text-2xl font-bold text-slate-100">Forensic Activity Timeline</h1>
        <p className="text-xs text-slate-400">
          Chronological reconstruction of transactions, co-spends, peel chain hops, and mixing events across all monitored addresses.
        </p>
      </div>

      {/* Timeline Stream */}
      <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
        {transactions.map((tx, idx) => (
          <div key={tx.txid} className="relative space-y-2 group">
            {/* Timeline Dot */}
            <div className="absolute -left-6 top-1.5 w-3 h-3 rounded-full bg-slate-900 border-2 border-cyan-400 group-hover:bg-cyan-400 transition" />

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl hover:border-slate-700 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-200">
                    {new Date(tx.timestamp * 1000).toLocaleString()}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                    Block #{tx.blockHeight}
                  </span>
                  {tx.isCoinJoin && (
                    <span className="text-[10px] font-mono font-bold text-rose-400 bg-rose-950 px-2 py-0.5 rounded border border-rose-800">
                      COINJOIN
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/investigate/transaction?q=${tx.txid}`)}
                    className="text-xs font-mono text-cyan-400 hover:underline hover:text-cyan-300 break-all text-left"
                  >
                    {tx.txid}
                  </button>
                </div>

                <div className="text-xs text-slate-400 flex items-center gap-4">
                  <span>{tx.inputs.length} input(s)</span>
                  <span>•</span>
                  <span>{tx.outputs.length} output(s)</span>
                  <span>•</span>
                  <span className="font-mono">Fee: {tx.feeSats} sats</span>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 font-mono">
                <div className="text-right">
                  <span className="text-sm font-bold text-emerald-400">
                    {(tx.totalOutputSats / 1e8).toFixed(8)} BTC
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    ~${((tx.totalOutputSats / 1e8) * 96500).toLocaleString('en-US', { maximumFractionDigits: 2 })}
                  </span>
                </div>

                <button
                  onClick={() => navigate(`/investigate/transaction?q=${tx.txid}`)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
