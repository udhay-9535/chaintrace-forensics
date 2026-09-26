import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Layers, 
  Cpu, 
  Terminal, 
  HardDrive, 
  Radio, 
  RefreshCw, 
  Play, 
  CheckCircle, 
  AlertTriangle, 
  Search,
  Filter,
  Sparkles,
  Zap,
  Clock,
  ArrowRight,
  Server
} from 'lucide-react';
import { api } from '../services/api';
import { 
  DataLakeStatus, 
  DataLakePartition, 
  IngestionWorkerStatus, 
  StreamingPipelineStatus, 
  DeadLetterRecord, 
  FeatureDefinition, 
  OlapQueryResult 
} from '../types';

export const DataPlatformPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'lake' | 'streaming' | 'features' | 'olap'>('lake');
  
  // Data Lake State
  const [lakeStatus, setLakeStatus] = useState<DataLakeStatus | null>(null);
  const [partitions, setPartitions] = useState<DataLakePartition[]>([]);
  const [selectedChain, setSelectedChain] = useState<string>('all');
  
  // Streaming State
  const [workers, setWorkers] = useState<IngestionWorkerStatus[]>([]);
  const [pipelines, setPipelines] = useState<StreamingPipelineStatus[]>([]);
  const [dlqRecords, setDlqRecords] = useState<DeadLetterRecord[]>([]);
  const [retryingDlqId, setRetryingDlqId] = useState<string | null>(null);

  // Features State
  const [features, setFeatures] = useState<FeatureDefinition[]>([]);
  const [testAddress, setTestAddress] = useState<string>('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa');
  const [addressFeatures, setAddressFeatures] = useState<any>(null);
  const [isCalculatingFeatures, setIsCalculatingFeatures] = useState<boolean>(false);

  // OLAP Engine State
  const [olapQuery, setOlapQuery] = useState<string>('SELECT txid, blockHeight, totalVolumeBtc, feeSats, riskLevel\nFROM btc_transactions_analytical\nWHERE totalVolumeBtc > 5.0 AND riskLevel IN (\'High\', \'Critical\')\nORDER BY timestamp DESC\nLIMIT 20;');
  const [olapResult, setOlapResult] = useState<OlapQueryResult | null>(null);
  const [isExecutingOlap, setIsExecutingOlap] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadStreaming, 6000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [lake, parts, wrks, pipes, dlq, feats] = await Promise.all([
        api.getDataLakeStatus(),
        api.getDataLakePartitions(),
        api.getStreamingWorkers(),
        api.getStreamingPipelines(),
        api.getStreamingDlq(),
        api.getFeatures()
      ]);
      setLakeStatus(lake);
      setPartitions(parts);
      setWorkers(wrks);
      setPipelines(pipes);
      setDlqRecords(dlq);
      setFeatures(feats);
    } catch (err) {
      console.error('Failed to load data platform status', err);
    } finally {
      setLoading(false);
    }
  };

  const loadStreaming = async () => {
    try {
      const [wrks, pipes, dlq] = await Promise.all([
        api.getStreamingWorkers(),
        api.getStreamingPipelines(),
        api.getStreamingDlq()
      ]);
      setWorkers(wrks);
      setPipelines(pipes);
      setDlqRecords(dlq);
    } catch {}
  };

  const handleRetryDlq = async (id: string) => {
    setRetryingDlqId(id);
    try {
      await api.retryDlqRecord(id);
      const updatedDlq = await api.getStreamingDlq();
      setDlqRecords(updatedDlq);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setRetryingDlqId(null);
    }
  };

  const handleCalculateFeatures = async () => {
    if (!testAddress.trim()) return;
    setIsCalculatingFeatures(true);
    try {
      const res = await api.getAddressFeatures(testAddress.trim());
      setAddressFeatures(res);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsCalculatingFeatures(false);
    }
  };

  const handleExecuteOlap = async () => {
    setIsExecutingOlap(true);
    try {
      const res = await api.runOlapQuery({
        sqlQuery: olapQuery,
        limit: 25,
        filters: {
          minValueSats: 500000000 // 5 BTC
        }
      });
      setOlapResult(res);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsExecutingOlap(false);
    }
  };

  const filteredPartitions = selectedChain === 'all' 
    ? partitions 
    : partitions.filter(p => p.chain === selectedChain);

  return (
    <div id="data-platform-page" className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
            <Database className="w-3.5 h-3.5" />
            <span>Omniscale Distributed Architecture</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
            <span>Data Platform & 15B+ Corpus Engine</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-mono font-normal">
              15.42 Billion Records Indexed
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Canonical immutable Parquet data lake, distributed streaming pipelines, real-time feature store, and high-speed columnar OLAP engine.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-slate-300 hover:text-slate-100 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh State</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800/80 gap-2">
        <button
          onClick={() => setActiveTab('lake')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'lake'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <HardDrive className="w-3.5 h-3.5" />
          <span>Parquet Data Lake (15.4B Rows)</span>
        </button>
        <button
          onClick={() => setActiveTab('streaming')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'streaming'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Real-Time Streaming & DLQ</span>
          {dlqRecords.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono">
              {dlqRecords.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('features')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'features'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Feature Store (v2.4)</span>
        </button>
        <button
          onClick={() => setActiveTab('olap')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'olap'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Columnar OLAP Query Engine</span>
        </button>
      </div>

      {/* Tab 1: Parquet Data Lake */}
      {activeTab === 'lake' && (
        <div className="space-y-6">
          {/* Top Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">Total Indexed Corpus</div>
              <div className="text-2xl font-bold font-mono text-cyan-400">15.42B</div>
              <div className="text-[10px] text-slate-400 mt-1">Append-only immutable records</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">Data Lake Volume</div>
              <div className="text-2xl font-bold font-mono text-purple-400">142.8 TB</div>
              <div className="text-[10px] text-slate-400 mt-1">Compressed (ZSTD 4.8x ratio)</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">Active Partitions</div>
              <div className="text-2xl font-bold font-mono text-emerald-400">{lakeStatus?.partitionCount || 4892}</div>
              <div className="text-[10px] text-slate-400 mt-1">Pruned dynamically per query</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">Canonical Format</div>
              <div className="text-sm font-bold font-mono text-slate-200 truncate">Apache Parquet / Iceberg</div>
              <div className="text-[10px] text-slate-400 mt-1">Schema Evolution v3.2</div>
            </div>
          </div>

          {/* Canonical 5-Tier Layer Architecture */}
          <div className="p-5 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Canonical 5-Tier Data Lake Architecture</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {lakeStatus?.layers.map(layer => (
                <div key={layer.layer} className="p-3 rounded-lg bg-slate-950/80 border border-slate-800/80">
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <span className="font-bold text-cyan-300">{layer.layer}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {layer.status}
                    </span>
                  </div>
                  <div className="text-lg font-bold font-mono text-slate-100">
                    {(layer.recordCount / 1e9).toFixed(2)}B
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {(layer.sizeGb / 1024).toFixed(1)} TB Parquet
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Parquet Partition Browser */}
          <div className="rounded-xl bg-slate-900/40 border border-slate-800/80 overflow-hidden">
            <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-purple-400" />
                <span>Parquet Partition Sample Manifest</span>
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-mono">Chain:</span>
                <select
                  value={selectedChain}
                  onChange={(e) => setSelectedChain(e.target.value)}
                  className="bg-slate-950 border border-slate-700/80 rounded px-2 py-1 text-xs text-slate-200 font-mono"
                >
                  <option value="all">All Chains (4)</option>
                  <option value="bitcoin">Bitcoin Mainnet</option>
                  <option value="ethereum">Ethereum</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800/80">
                  <tr>
                    <th className="p-3">Partition ID</th>
                    <th className="p-3">Chain & Type</th>
                    <th className="p-3">Layer</th>
                    <th className="p-3">Partition Key</th>
                    <th className="p-3 text-right">Records</th>
                    <th className="p-3 text-right">Size</th>
                    <th className="p-3">Compression</th>
                    <th className="p-3">S3 Storage Path</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredPartitions.map(p => (
                    <tr key={p.id} className="hover:bg-slate-800/30 transition">
                      <td className="p-3 text-cyan-300 font-bold">{p.id}</td>
                      <td className="p-3 uppercase text-slate-200">{p.chain} / {p.dataType}</td>
                      <td className="p-3">
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-200 border border-slate-700">
                          {p.layer}
                        </span>
                      </td>
                      <td className="p-3 text-slate-400">{p.partitionKey}</td>
                      <td className="p-3 text-right text-slate-100 font-bold">{p.recordCount.toLocaleString()}</td>
                      <td className="p-3 text-right text-slate-400">{(p.sizeBytes / 1024 / 1024 / 1024).toFixed(2)} GB</td>
                      <td className="p-3 text-emerald-400">{p.compression}</td>
                      <td className="p-3 text-slate-400 truncate max-w-xs">{p.storageLocation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Streaming & Ingestion */}
      {activeTab === 'streaming' && (
        <div className="space-y-6">
          {/* Ingestion Workers Grid */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>Distributed Ingestion Workers</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workers.map(w => (
                <div key={w.workerId} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-100">{w.name}</div>
                      <div className="text-[10px] font-mono text-slate-400">{w.workerId}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      {w.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs font-mono pt-2 border-t border-slate-800/60">
                    <div>
                      <div className="text-[10px] text-slate-400">Throughput</div>
                      <div className="text-cyan-300 font-bold">{w.recordsPerSecond.toLocaleString()} rec/s</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Checkpoint</div>
                      <div className="text-slate-200 font-bold">#{w.checkpointHeight}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Stream Lag</div>
                      <div className="text-emerald-400 font-bold">{w.lagSeconds}s</div>
                    </div>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 truncate bg-slate-950/80 p-1.5 rounded border border-slate-800">
                    Batch: {w.currentBatch}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Streaming Kafka / Redpanda Pipelines */}
          <div className="rounded-xl bg-slate-900/40 border border-slate-800/80 overflow-hidden">
            <div className="p-4 border-b border-slate-800/80">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-400" />
                <span>Streaming Event Bus Pipelines (Kafka / Redpanda)</span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800/80">
                  <tr>
                    <th className="p-3">Pipeline ID</th>
                    <th className="p-3">Source Service</th>
                    <th className="p-3">Topic Name</th>
                    <th className="p-3">Consumer Group</th>
                    <th className="p-3 text-right">Event Rate</th>
                    <th className="p-3 text-right">Queue Depth</th>
                    <th className="p-3">Idempotent</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {pipelines.map(p => (
                    <tr key={p.pipeline} className="hover:bg-slate-800/30 transition">
                      <td className="p-3 font-bold text-cyan-300">{p.pipeline}</td>
                      <td className="p-3 text-slate-200">{p.source}</td>
                      <td className="p-3 text-purple-300">{p.topic}</td>
                      <td className="p-3 text-slate-400">{p.consumerGroup}</td>
                      <td className="p-3 text-right text-emerald-400 font-bold">{p.eventRate.toLocaleString()} /s</td>
                      <td className="p-3 text-right text-slate-200">{p.queueDepth}</td>
                      <td className="p-3 text-emerald-400">
                        <CheckCircle className="w-3.5 h-3.5 inline mr-1" /> Yes
                      </td>
                      <td className="p-3 text-emerald-400 font-bold">{p.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Dead Letter Queue (DLQ) & Resilience */}
          <div className="p-5 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Dead Letter Queue (DLQ) & Self-Healing</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                {dlqRecords.length} items requiring review or auto-retry
              </span>
            </div>
            {dlqRecords.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 font-mono bg-slate-950/60 rounded-lg">
                DLQ is clean. Zero unhandled ingestion failures.
              </div>
            ) : (
              <div className="space-y-2">
                {dlqRecords.map(rec => (
                  <div key={rec.id} className="p-3 rounded-lg bg-slate-950/80 border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-amber-400 font-bold">{rec.eventId}</span>
                        <span className="text-slate-400">({rec.topic})</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                          Retries: {rec.retryCount}/{rec.maxRetries}
                        </span>
                      </div>
                      <div className="text-slate-300 text-[11px]">{rec.errorReason}</div>
                    </div>
                    <button
                      onClick={() => handleRetryDlq(rec.id)}
                      disabled={retryingDlqId === rec.id}
                      className="px-3 py-1.5 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/30 transition shrink-0 self-start md:self-auto"
                    >
                      {retryingDlqId === rec.id ? 'Retrying...' : 'Dispatch Re-Ingest'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Feature Store */}
      {activeTab === 'features' && (
        <div className="space-y-6">
          {/* Address Feature Vector Tester */}
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>Real-Time On-Chain Feature Vector Calculator</span>
            </h3>
            <div className="flex flex-col md:flex-row gap-3">
              <input
                type="text"
                value={testAddress}
                onChange={(e) => setTestAddress(e.target.value)}
                placeholder="Enter BTC Address..."
                className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700/80 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={handleCalculateFeatures}
                disabled={isCalculatingFeatures}
                className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 transition shrink-0"
              >
                {isCalculatingFeatures ? 'Computing...' : 'Calculate Features'}
              </button>
            </div>

            {addressFeatures && (
              <div className="p-4 rounded-lg bg-slate-950/90 border border-slate-800 space-y-3">
                <div className="text-xs font-mono text-cyan-300 font-bold">
                  Feature Vector for: {addressFeatures.address}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
                  {Object.entries(addressFeatures.features).map(([k, v]) => (
                    <div key={k} className="p-2.5 rounded bg-slate-900/80 border border-slate-800">
                      <div className="text-[10px] text-slate-400 truncate">{k}</div>
                      <div className="text-sm font-bold text-slate-100 mt-0.5">{String(v)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Feature Registry Table */}
          <div className="rounded-xl bg-slate-900/40 border border-slate-800/80 overflow-hidden">
            <div className="p-4 border-b border-slate-800/80">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>Feature Store Registry (v2.4)</span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800/80">
                  <tr>
                    <th className="p-3">Feature ID & Name</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Data Type</th>
                    <th className="p-3">Update Cadence</th>
                    <th className="p-3 text-right">Null %</th>
                    <th className="p-3 text-right">Variance</th>
                    <th className="p-3 text-center">Rank</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {features.map(f => (
                    <tr key={f.featureId} className="hover:bg-slate-800/30 transition">
                      <td className="p-3">
                        <div className="font-bold text-cyan-300">{f.name}</div>
                        <div className="text-[10px] text-slate-400">{f.featureId}</div>
                      </td>
                      <td className="p-3 text-slate-200">{f.category}</td>
                      <td className="p-3 text-purple-300">{f.dataType}</td>
                      <td className="p-3 text-emerald-400">{f.updateFrequency}</td>
                      <td className="p-3 text-right text-slate-400">{(f.nullPercentage * 100).toFixed(1)}%</td>
                      <td className="p-3 text-right text-slate-200">{f.variance.toFixed(2)}</td>
                      <td className="p-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300">
                          #{f.importanceRank}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Columnar OLAP Query Engine */}
      {activeTab === 'olap' && (
        <div className="space-y-6">
          {/* Query Editor Box */}
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span>Distributed Columnar SQL Query Editor (ClickHouse Protocol)</span>
              </h3>
              <span className="text-[11px] font-mono text-cyan-400">
                Predicate & Aggregation Pushdown Enabled
              </span>
            </div>

            <textarea
              value={olapQuery}
              onChange={(e) => setOlapQuery(e.target.value)}
              rows={5}
              className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700/80 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500 resize-y"
            />

            <div className="flex items-center justify-between">
              <div className="text-[11px] font-mono text-slate-400">
                Estimated scan cost: ~1.85B rows / 48 partitions
              </div>
              <button
                onClick={handleExecuteOlap}
                disabled={isExecutingOlap}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 transition"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isExecutingOlap ? 'Executing Query...' : 'Execute OLAP Query'}</span>
              </button>
            </div>
          </div>

          {/* Query Results & Telemetry */}
          {olapResult && (
            <div className="rounded-xl bg-slate-900/40 border border-slate-800/80 overflow-hidden space-y-4 p-4">
              {/* Telemetry Bar */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs font-mono p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                <div>
                  <div className="text-[10px] text-slate-400">Execution Time</div>
                  <div className="text-emerald-400 font-bold">{olapResult.executionTimeMs} ms</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Rows Scanned</div>
                  <div className="text-cyan-300 font-bold">{olapResult.scannedRowsEstimate.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Data Scanned</div>
                  <div className="text-purple-300 font-bold">{(olapResult.scannedBytesEstimate / 1024 / 1024 / 1024).toFixed(2)} GB</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Pruning Ratio</div>
                  <div className="text-emerald-400 font-bold">{(olapResult.partitionPrunedRatio * 100).toFixed(0)}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Scan Tier</div>
                  <div className="text-amber-400 font-bold">{olapResult.costGovernance.estimatedScanTier}</div>
                </div>
              </div>

              {/* Data Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800/80">
                    <tr>
                      {olapResult.columns.map(c => (
                        <th key={c} className="p-3">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {olapResult.rows.map((r, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/30 transition">
                        {olapResult.columns.map(col => (
                          <td key={col} className="p-3 truncate max-w-xs">
                            {typeof r[col] === 'boolean' ? (r[col] ? 'TRUE' : 'FALSE') : String(r[col])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
