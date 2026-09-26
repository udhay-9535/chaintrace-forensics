import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { BitcoinBlock } from '../types';
import { Blocks, Search, Copy, Check, Hash, ExternalLink, HardDrive, Pickaxe } from 'lucide-react';

export const BlockInvestigation: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const blockParam = searchParams.get('q') || '858920';
  const [query, setQuery] = useState(blockParam);
  const [block, setBlock] = useState<BitcoinBlock | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCopied, setIsCopied] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadBlock = async () => {
      setIsLoading(true);
      try {
        const data = await api.getBlock(blockParam);
        setBlock(data);
      } catch (err) {
        console.error('Failed to load block:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadBlock();
  }, [blockParam]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchParams({ q: query.trim() });
  };

  return (
    <div id="block-investigation-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2 w-full max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              id="block-search-input"
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Enter Bitcoin block height or 64-char block hash..."
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <button
            id="block-inspect-btn"
            type="submit"
            className="px-5 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-lg transition"
          >
            Inspect Block
          </button>
        </form>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setQuery('858920');
              setSearchParams({ q: '858920' });
            }}
            className="px-3 py-1 bg-amber-950/60 hover:bg-amber-900 border border-amber-800 rounded text-xs font-mono text-amber-300 transition"
          >
            Block #858,920 (Tip)
          </button>
        </div>
      </div>

      {block && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                    BITCOIN BLOCK #{block.height.toLocaleString()}
                  </span>
                  {block.miner && (
                    <span className="text-[10px] font-semibold text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 flex items-center gap-1">
                      <Pickaxe className="w-3 h-3" />
                      MINED BY: {block.miner}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <h2 className="text-sm sm:text-base font-bold font-mono text-slate-100 break-all select-all">
                    {block.hash}
                  </h2>
                </div>
              </div>

              <div className="text-right font-mono">
                <span className="text-xs text-slate-400 block">Block Timestamp</span>
                <span className="text-sm font-semibold text-slate-200">
                  {new Date(block.timestamp * 1000).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-800">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 block">TRANSACTIONS</span>
                <p className="text-lg font-bold font-mono text-cyan-400">{block.txCount}</p>
                <span className="text-[10px] text-slate-500 font-mono">Included in Block</span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 block">BLOCK REWARD</span>
                <p className="text-lg font-bold font-mono text-emerald-400">
                  {(block.rewardSats / 1e8).toFixed(4)} BTC
                </p>
                <span className="text-[10px] text-slate-500 font-mono">Subsidy + Fees</span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 block">BLOCK SIZE</span>
                <p className="text-lg font-bold font-mono text-slate-200">
                  {(block.sizeBytes / 1e6).toFixed(2)} MB
                </p>
                <span className="text-[10px] text-slate-500 font-mono">Payload Size</span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <span className="text-[10px] font-mono text-slate-500 block">NONCE</span>
                <p className="text-lg font-bold font-mono text-purple-400">{block.nonce}</p>
                <span className="text-[10px] text-slate-500 font-mono">PoW Solution</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-100">Block Headers & Merkle Root</h3>
            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <span className="text-slate-500 text-[10px] block">MERKLE ROOT</span>
                <span className="text-slate-200 break-all">{block.merkleRoot}</span>
              </div>
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <span className="text-slate-500 text-[10px] block">PREVIOUS BLOCK HASH</span>
                <button
                  onClick={() => {
                    setSearchParams({ q: block.prevHash });
                  }}
                  className="text-cyan-400 hover:underline break-all text-left"
                >
                  {block.prevHash}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
