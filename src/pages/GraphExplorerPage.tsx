import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { ForensicGraphData } from '../types';
import { ForensicGraph } from '../components/graph/ForensicGraph';
import { 
  GitFork, 
  Search, 
  Sliders, 
  Layers, 
  Download, 
  RotateCcw, 
  Sparkles, 
  ShieldAlert,
  Loader2
} from 'lucide-react';

export const GraphExplorerPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '1LazarusHeistVictimDrain99x8a7b6c5d4e';
  const [query, setQuery] = useState<string>(initialQuery);
  const [depth, setDepth] = useState<number>(2);
  const [graphData, setGraphData] = useState<ForensicGraphData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadGraph = async (q: string, d: number) => {
    setIsLoading(true);
    try {
      const data = await api.getGraphData(q, d, 60);
      setGraphData(data);
    } catch (err) {
      console.error('Failed to load forensic graph:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      loadGraph(initialQuery, depth);
    }
  }, [initialQuery, depth]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchParams({ q: query.trim() });
  };

  const handleExportJSON = () => {
    if (!graphData) return;
    const blob = new Blob([JSON.stringify(graphData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chaintrace-graph-${Date.now()}.json`;
    a.click();
  };

  return (
    <div id="graph-explorer-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Search & Graph Controls */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                id="graph-search-input"
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Enter Address, TxID, Cluster ID, or Entity to center graph..."
                className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <button
              id="render-graph-btn"
              type="submit"
              className="px-5 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-lg transition"
            >
              Render Graph
            </button>
          </form>

          {/* Depth & Export Controls */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
              <span className="text-slate-400 text-[11px] font-mono">Hop Depth:</span>
              <div className="flex gap-1">
                {[1, 2, 3].map(d => (
                  <button
                    key={d}
                    onClick={() => setDepth(d)}
                    className={`px-2 py-0.5 rounded text-xs font-mono transition ${
                      depth === d
                        ? 'bg-cyan-500 text-slate-950 font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleExportJSON}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-mono border border-slate-700 transition"
              title="Export Graph as JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        {/* Preset Scenarios */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1">
          <span className="text-[11px] font-mono text-slate-500 shrink-0">Investigation Scenarios:</span>
          <button
            onClick={() => {
              setQuery('1LazarusHeistVictimDrain99x8a7b6c5d4e');
              setSearchParams({ q: '1LazarusHeistVictimDrain99x8a7b6c5d4e' });
            }}
            className="px-2.5 py-1 bg-rose-950/60 hover:bg-rose-900 border border-rose-800/60 rounded text-[11px] font-mono text-rose-300 transition shrink-0"
          >
            Lazarus Ransomware Genesis
          </button>
          <button
            onClick={() => {
              setQuery('bc1qwasabicoinjoincoordinator9988776655');
              setSearchParams({ q: 'bc1qwasabicoinjoincoordinator9988776655' });
            }}
            className="px-2.5 py-1 bg-amber-950/60 hover:bg-amber-900 border border-amber-800/60 rounded text-[11px] font-mono text-amber-300 transition shrink-0"
          >
            Wasabi Mixing Pool
          </button>
          <button
            onClick={() => {
              setQuery('1BinanceHotWalletCustody0123456789abc');
              setSearchParams({ q: '1BinanceHotWalletCustody0123456789abc' });
            }}
            className="px-2.5 py-1 bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-800/60 rounded text-[11px] font-mono text-cyan-300 transition shrink-0"
          >
            Binance VASP Deposit Hub
          </button>
        </div>
      </div>

      {/* Graph Area */}
      {isLoading ? (
        <div className="h-[650px] rounded-2xl border border-slate-800 bg-slate-950 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-xs font-mono text-slate-400">Constructing multi-hop UTXO relationship graph...</p>
        </div>
      ) : graphData ? (
        <div className="space-y-2">
          <ForensicGraph data={graphData} height={650} />
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 px-2">
            <span>Rendered {graphData.nodes.length} Nodes & {graphData.edges.length} Directed Edges</span>
            <span>Tip: Drag nodes to rearrange • Scroll to zoom • Click node to inspect details</span>
          </div>
        </div>
      ) : null}
    </div>
  );
};
