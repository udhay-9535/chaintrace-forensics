import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { BitcoinBlock, BitcoinTransaction } from '../types';
import { Database, Blocks, Hash, ArrowRight, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const BlockchainDataPage: React.FC = () => {
  const [blocks, setBlocks] = useState<BitcoinBlock[]>([]);
  const [transactions, setTransactions] = useState<BitcoinTransaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [b, tx] = await Promise.all([
          api.getBlocks(),
          api.getTransactions()
        ]);
        setBlocks(b);
        setTransactions(tx);
      } catch (err) {
        console.error('Failed to load blockchain data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div id="blockchain-data-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800">
            RAW BLOCKCHAIN EXPLORER
          </span>
        </div>
        <h1 className="text-2xl font-bold text-slate-100">Indexed Bitcoin Blockchain Data</h1>
        <p className="text-xs text-slate-400">
          Live stream of synchronized Bitcoin mainnet blocks and indexed forensic UTXO transactions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latest Blocks */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Blocks className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-slate-100">Latest Blocks</h3>
            </div>
          </div>

          <div className="divide-y divide-slate-800/80">
            {blocks.map(b => (
              <div
                key={b.hash}
                onClick={() => navigate(`/investigate/block?q=${b.height}`)}
                className="p-4 hover:bg-slate-850/50 cursor-pointer transition flex items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-xs font-bold text-amber-400">#{b.height.toLocaleString()}</span>
                    <span className="text-[10px] text-slate-500">{new Date(b.timestamp * 1000).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400 truncate">{b.hash}</p>
                </div>
                <div className="text-right font-mono text-xs">
                  <span className="text-slate-200 font-bold block">{b.txCount} txs</span>
                  <span className="text-[10px] text-emerald-400">{(b.rewardSats / 1e8).toFixed(2)} BTC</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Latest Transactions */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-slate-100">Indexed Transactions</h3>
            </div>
          </div>

          <div className="divide-y divide-slate-800/80">
            {transactions.map(tx => (
              <div
                key={tx.txid}
                onClick={() => navigate(`/investigate/transaction?q=${tx.txid}`)}
                className="p-4 hover:bg-slate-850/50 cursor-pointer transition flex items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <span className="text-xs font-mono text-cyan-400 truncate block">{tx.txid}</span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date(tx.timestamp * 1000).toLocaleTimeString()} • {tx.inputs.length} in / {tx.outputs.length} out
                  </span>
                </div>
                <div className="text-right font-mono text-xs font-bold text-slate-200 shrink-0">
                  {(tx.totalOutputSats / 1e8).toFixed(4)} BTC
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
