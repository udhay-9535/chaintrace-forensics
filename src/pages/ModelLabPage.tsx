import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  BrainCircuit, 
  Sparkles, 
  CheckCircle, 
  XCircle, 
  HelpCircle, 
  Activity, 
  ShieldCheck, 
  Layers, 
  Clock, 
  AlertTriangle,
  RefreshCw,
  Sliders,
  Database
} from 'lucide-react';
import { api } from '../services/api';
import { MLModelRegistryEntry, HumanInTheLoopReviewItem } from '../types';

export const ModelLabPage: React.FC = () => {
  const [models, setModels] = useState<MLModelRegistryEntry[]>([]);
  const [reviewQueue, setReviewQueue] = useState<HumanInTheLoopReviewItem[]>([]);
  const [activeTab, setActiveTab] = useState<'registry' | 'hitl' | 'strategy'>('registry');
  const [loading, setLoading] = useState<boolean>(true);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  useEffect(() => {
    loadModelsAndQueue();
  }, []);

  const loadModelsAndQueue = async () => {
    setLoading(true);
    try {
      const [mdls, queue] = await Promise.all([
        api.getModels(),
        api.getHitlReviewQueue()
      ]);
      setModels(mdls);
      setReviewQueue(queue);
    } catch (err) {
      console.error('Failed to load MLOps models', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (id: string, decision: 'ACCEPTED' | 'REJECTED' | 'UNCERTAIN') => {
    setActionInProgress(id);
    try {
      await api.submitHitlDecision(id, decision, 'Special Agent Udhay', `Forensic signoff: ${decision}`);
      const updatedQueue = await api.getHitlReviewQueue();
      setReviewQueue(updatedQueue);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionInProgress(null);
    }
  };

  return (
    <div id="model-lab-page" className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-purple-400 uppercase tracking-wider mb-1">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>Distributed ML & Forensic Graph AI</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
            <span>Model Registry & 15B AI Strategy</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/30 font-mono font-normal">
              GNN + Temporal Transformer + Heuristic Ensemble
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Model governance, 15B training corpus sampling strategies, zero-leakage temporal validation, drift telemetry, and Human-In-The-Loop review.
          </p>
        </div>
        <button
          onClick={loadModelsAndQueue}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-slate-300 hover:text-slate-100 transition self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Registry</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800/80 gap-2">
        <button
          onClick={() => setActiveTab('registry')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'registry'
              ? 'border-purple-400 text-purple-300 bg-purple-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>Model Registry ({models.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('hitl')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'hitl'
              ? 'border-purple-400 text-purple-300 bg-purple-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Human-In-The-Loop Queue</span>
          {reviewQueue.filter(q => q.status === 'PENDING_ANALYST').length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-mono">
              {reviewQueue.filter(q => q.status === 'PENDING_ANALYST').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('strategy')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition ${
            activeTab === 'strategy'
              ? 'border-purple-400 text-purple-300 bg-purple-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>15B Training Methodology & Sampling</span>
        </button>
      </div>

      {/* Tab 1: Model Registry Cards */}
      {activeTab === 'registry' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {models.map(m => (
              <div key={m.modelId} className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm font-bold text-slate-100 flex items-center gap-2">
                      <span>{m.modelName}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-mono">
                        {m.version}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-purple-400 mt-0.5">{m.architecture}</div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    m.status === 'Production'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                  }`}>
                    {m.status}
                  </span>
                </div>

                <div className="text-xs text-slate-400 font-mono bg-slate-950/80 p-2 rounded border border-slate-800">
                  <span className="text-slate-400">Corpus Tier: </span>
                  <span className="text-slate-200">{m.trainingCorpusTier}</span>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-4 gap-2 text-xs font-mono pt-1">
                  <div className="p-2 rounded bg-slate-950 border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-400">Precision</div>
                    <div className="text-emerald-400 font-bold mt-0.5">{(m.metrics.precision * 100).toFixed(1)}%</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-400">Recall</div>
                    <div className="text-cyan-300 font-bold mt-0.5">{(m.metrics.recall * 100).toFixed(1)}%</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-400">F1 Score</div>
                    <div className="text-purple-300 font-bold mt-0.5">{(m.metrics.f1Score * 100).toFixed(1)}%</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-400">P99 Latency</div>
                    <div className="text-slate-100 font-bold mt-0.5">{m.metrics.inferenceLatencyP99Ms} ms</div>
                  </div>
                </div>

                {/* Drift Monitoring */}
                <div className="flex items-center justify-between text-xs font-mono p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Drift Telemetry:</span>
                  </span>
                  <span className="text-emerald-400 font-bold">{m.driftStatus}</span>
                </div>

                {/* Limitations */}
                <div className="space-y-1 text-[11px] text-slate-400 font-mono">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Known Model Boundaries:</div>
                  {m.limitations.map((lim, idx) => (
                    <div key={idx} className="flex items-start gap-1.5">
                      <span className="text-purple-400 shrink-0">•</span>
                      <span>{lim}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Human-In-The-Loop Review Queue */}
      {activeTab === 'hitl' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/20 text-xs font-mono text-slate-300">
            <span className="text-purple-300 font-bold">Forensic Integrity Rule: </span>
            Machine learning candidate clusters and entity attributions with uncertainty (&gt;0.05) are queued here. Analyst confirmations or rejections are cryptographically recorded and routed back into the active retraining dataset.
          </div>

          <div className="space-y-3">
            {reviewQueue.map(item => (
              <div key={item.id} className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono uppercase text-purple-400 font-bold">
                      {item.targetType.replace('_', ' ')}
                    </div>
                    <div className="text-sm font-bold text-slate-100 font-mono mt-0.5">
                      {item.targetIdentifier}
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold self-start md:self-auto ${
                    item.status === 'PENDING_ANALYST'
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      : item.status === 'ACCEPTED'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                  }`}>
                    {item.status}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="font-bold text-cyan-300">Model: {item.modelSuggestion.modelId}</span>
                    <span className="text-emerald-400">Confidence: {(item.modelSuggestion.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="text-slate-200">{item.modelSuggestion.suggestion}</div>
                  <div className="space-y-1 pt-1 border-t border-slate-800">
                    <div className="text-[10px] text-slate-400 uppercase">Supporting Signals:</div>
                    {item.modelSuggestion.supportingSignals.map((sig, idx) => (
                      <div key={idx} className="text-[11px] text-slate-300 flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-cyan-400"></span>
                        <span>{sig}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {item.status === 'PENDING_ANALYST' ? (
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={() => handleDecision(item.id, 'ACCEPTED')}
                      disabled={actionInProgress === item.id}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30 text-xs font-semibold transition"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Accept & Append to Ground Truth</span>
                    </button>
                    <button
                      onClick={() => handleDecision(item.id, 'REJECTED')}
                      disabled={actionInProgress === item.id}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30 text-xs font-semibold transition"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject Inference</span>
                    </button>
                    <button
                      onClick={() => handleDecision(item.id, 'UNCERTAIN')}
                      disabled={actionInProgress === item.id}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-medium transition"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Mark Uncertain</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-xs font-mono text-slate-400 p-2 rounded bg-slate-950 border border-slate-800">
                    Decision recorded by <span className="text-slate-200">{item.analystDecision?.analystName}</span>: {item.analystDecision?.decision} ({item.analystDecision?.reason})
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: 15B Training Methodology */}
      {activeTab === 'strategy' && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" />
              <span>15B Scale Model Training & Sampling Framework</span>
            </h3>
            <p className="text-xs text-slate-400">
              Training ML models across 15.4 Billion+ transactional records requires disciplined partitioning, graph subsampling, and strict temporal backtesting to prevent lookahead bias and data leakage.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-cyan-300 font-bold">1. Subgraph Stratified Sampling</div>
                <div className="text-slate-400 text-[11px]">
                  Extracts 250M high-entropy subgraphs centered around known exchange anchors, mixers, and darknet clusters, preserving degree distributions without memory overflow.
                </div>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-purple-300 font-bold">2. Temporal Split Validation</div>
                <div className="text-slate-400 text-[11px]">
                  Train data strictly split before Block #820000; test validation evaluated on Blocks #820001 - #859148. Guarantees 0% future-leakage during anomaly detection.
                </div>
              </div>
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-emerald-300 font-bold">3. Ground Truth Feedback Loop</div>
                <div className="text-slate-400 text-[11px]">
                  Human-In-The-Loop analyst attestations and confirmed Law Enforcement seizures are fed continuously into active learning retrain pipelines.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
