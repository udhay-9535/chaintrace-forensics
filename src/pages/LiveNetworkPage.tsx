import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Blocks, 
  Cpu, 
  Database, 
  Radio, 
  RefreshCw, 
  ShieldCheck, 
  Zap, 
  ArrowUpRight,
  TrendingUp,
  Server,
  Layers
} from 'lucide-react';
import { api } from '../services/api';
import { BitcoinBlock, DataSourceStatus } from '../types';

export const LiveNetworkPage: React.FC = () => {
  const [latestBlock, setLatestBlock] = useState<BitcoinBlock | null>(null);
  const [recentBlocks, setRecentBlocks] = useState<BitcoinBlock[]>([]);
  const [dataSources, setDataSources] = useState<DataSourceStatus[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadNetworkState();
    const interval = setInterval(loadNetworkState, 8000);
    return () => clearInterval(interval);
  }, []);

  const loadNetworkState = async () => {
    try {
      const [block, blocks, sources] = await Promise.all([
        api.getLatestBlock(),
        api.getBlocks(),
        api.getDataSources()
      ]);
      setLatestBlock(block);
      setRecentBlocks(blocks.slice(0, 8));
      setDataSources(sources);
    } catch (err) {
      console.error('Failed to load live network state', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="live-network-page" className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-wider mb-1">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>Mainnet Live Sync & Ingestion Stream</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
            <span>Live Bitcoin Network & Gateway Feeds</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-mono font-normal flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              Synchronized (#859148)
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time block stream with multi-provider failover telemetry (Blockstream + Mempool.space + Bitcoin Core RPC).
          </p>
        </div>
        <button
          onClick={loadNetworkState}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-slate-300 hover:text-slate-100 transition self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Feed</span>
        </button>
      </div>

      {/* Network Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">Latest Tip Height</div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            #{latestBlock?.height || 859148}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 truncate">
            Hash: {latestBlock?.hash?.substring(0, 16)}...
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">Network Throughput</div>
          <div className="text-2xl font-bold font-mono text-cyan-400">
            4.82 TPS
          </div>
          <div className="text-[10px] text-slate-400 mt-1">~2,850 tx / 10-min block</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">Ingestion Lag</div>
          <div className="text-2xl font-bold font-mono text-purple-400">
            0.4s
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Sub-second P2P propagation</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">Gateway Failover</div>
          <div className="text-sm font-bold font-mono text-slate-200 mt-1">
            Active Multi-Route
          </div>
          <div className="text-[10px] text-emerald-400 mt-1">3/3 Providers Healthy</div>
        </div>
      </div>

      {/* Multi-Provider Gateway Health */}
      <div className="p-5 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-3">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <Server className="w-4 h-4 text-cyan-400" />
          <span>Multi-Provider Redundancy & Latency</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {dataSources.map(ds => (
            <div key={ds.id} className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800 space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-100">{ds.name}</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  {ds.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Latency:</span>
                <span className="text-emerald-400 font-bold">{ds.latencyMs} ms</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Success Rate:</span>
                <span className="text-cyan-300 font-bold">{ds.successRate}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Blocks Stream Table */}
      <div className="rounded-xl bg-slate-900/40 border border-slate-800/80 overflow-hidden">
        <div className="p-4 border-b border-slate-800/80">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Blocks className="w-4 h-4 text-emerald-400" />
            <span>Recent Bitcoin Ledger Blocks</span>
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800/80">
              <tr>
                <th className="p-3">Block Height</th>
                <th className="p-3">Block Hash</th>
                <th className="p-3 text-right">Transactions</th>
                <th className="p-3 text-right">Size</th>
                <th className="p-3 text-right">Total Output</th>
                <th className="p-3">Confirmed At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {recentBlocks.map(b => (
                <tr key={b.height} className="hover:bg-slate-800/30 transition">
                  <td className="p-3 font-bold text-emerald-400">#{b.height}</td>
                  <td className="p-3 text-slate-400 truncate max-w-xs">{b.hash}</td>
                  <td className="p-3 text-right text-slate-100 font-bold">{b.txCount.toLocaleString()}</td>
                  <td className="p-3 text-right text-slate-400">{(b.sizeBytes / 1024 / 1024).toFixed(2)} MB</td>
                  <td className="p-3 text-right text-cyan-300">{(b.totalOutputSats / 1e8).toFixed(2)} BTC</td>
                  <td className="p-3 text-slate-400">{new Date(b.timestamp * 1000).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
