import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  BrainCircuit, 
  FileText, 
  ShieldAlert, 
  CheckCircle, 
  HelpCircle, 
  Layers, 
  BookOpen,
  ArrowRight,
  RefreshCw,
  Search,
  ExternalLink
} from 'lucide-react';
import { api } from '../services/api';
import { CopilotQueryResponse, CopilotKnowledgeDoc } from '../types';

export const AiCopilotPage: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [subjectType, setSubjectType] = useState<'address' | 'transaction' | 'case'>('address');
  const [subjectId, setSubjectId] = useState<string>('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa');
  const [response, setResponse] = useState<CopilotQueryResponse | null>(null);
  const [ragDocs, setRagDocs] = useState<CopilotKnowledgeDoc[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    loadRagDocs();
  }, []);

  const loadRagDocs = async () => {
    try {
      const docs = await api.getCopilotRagDocs();
      setRagDocs(docs);
    } catch (err) {
      console.error('Failed to load RAG docs', err);
    }
  };

  const handleQuery = async (queryText?: string) => {
    const textToUse = queryText || prompt;
    if (!textToUse.trim()) return;

    setIsLoading(true);
    try {
      const res = await api.queryCopilot({
        userPrompt: textToUse,
        selectedSubject: subjectId.trim() ? {
          type: subjectType,
          id: subjectId.trim()
        } : undefined
      });
      setResponse(res);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const samplePrompts = [
    'Explain the H1 Multi-Input Clustering hypothesis and evaluate confidence for this address.',
    'Trace potential peel-chain change addresses and identify fund-flow to known exchanges.',
    'Assess OFAC SDN sanction exposure distance and summarize evidence for subpoena dossier.',
    'Formulate a 4-hop investigative timeline cross-referencing high-volume satoshi transfers.'
  ];

  return (
    <div id="ai-copilot-page" className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Server-Side Gemini 3.7 Flash & Grounded RAG</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
            <span>Forensic AI Investigation Copilot</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-mono font-normal">
              15B+ Corpus Grounded
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time investigative reasoning separating verifiable ledger facts, computed graph math, heuristic inferences, and unobserved caveats.
          </p>
        </div>
      </div>

      {/* Query Console Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Input Console & Subject Context */}
        <div className="lg:col-span-2 space-y-4">
          {/* Subject Context Selector */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3">
            <div className="text-xs font-mono uppercase text-slate-400 font-bold">Investigative Target Context</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <select
                value={subjectType}
                onChange={(e) => setSubjectType(e.target.value as any)}
                className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700/80 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
              >
                <option value="address">Address Context</option>
                <option value="transaction">Transaction Context</option>
                <option value="case">Investigation Case</option>
              </select>
              <input
                type="text"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                placeholder="Target identifier (Address / TXID / Case ID)..."
                className="md:col-span-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700/80 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Prompt Box */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask the Forensic Copilot (e.g., 'Analyze co-spending heuristics and draft evidence narrative...')"
              rows={3}
              className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700/80 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500 resize-none"
            />
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-400">
                Grounded against 15B Parquet Lake & BIP Heuristic Specifications
              </span>
              <button
                onClick={() => handleQuery()}
                disabled={isLoading || !prompt.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-bold hover:bg-cyan-400 transition disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isLoading ? 'Analyzing...' : 'Dispatch AI Query'}</span>
              </button>
            </div>
          </div>

          {/* Quick Prompts */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono text-slate-400 uppercase">Suggested Investigative Queries:</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {samplePrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setPrompt(p);
                    handleQuery(p);
                  }}
                  className="p-2.5 rounded-lg bg-slate-900/40 hover:bg-slate-800/60 border border-slate-800/80 text-left text-xs text-slate-300 transition flex items-center justify-between group"
                >
                  <span className="line-clamp-2">{p}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-cyan-400 opacity-0 group-hover:opacity-100 transition shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>

          {/* Response Display */}
          {response && (
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="text-xs font-mono text-cyan-300 font-bold flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-cyan-400" />
                  <span>Forensic Intelligence Evaluation</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  Latency: {response.executionTimeMs} ms
                </span>
              </div>

              {/* Structured Forensic Sections */}
              <div className="space-y-3">
                {response.structuredSections.map((sec, idx) => (
                  <div key={idx} className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className={`font-bold px-2 py-0.2 rounded text-[10px] ${
                        sec.type === 'FACT'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : sec.type === 'COMPUTED RESULT'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                          : sec.type === 'INFERENCE'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        [{sec.type}]
                      </span>
                      {sec.provenance && (
                        <span className="text-[10px] text-slate-400 truncate max-w-xs">
                          Src: {sec.provenance.source || sec.provenance.algorithm}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-200 leading-relaxed">{sec.text}</div>
                  </div>
                ))}
              </div>

              {/* Suggested Follow-up Actions */}
              {response.suggestedActionQueries.length > 0 && (
                <div className="pt-2 border-t border-slate-800 space-y-1.5">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Recommended Follow-up Steps:</div>
                  <div className="flex flex-wrap gap-2">
                    {response.suggestedActionQueries.map((act, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setPrompt(act);
                          handleQuery(act);
                        }}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-mono text-slate-300 transition"
                      >
                        {act}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: RAG Forensic Knowledge Base */}
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3">
            <h3 className="text-xs font-mono font-bold uppercase text-slate-300 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-purple-400" />
              <span>Grounded Forensic Standards (RAG)</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              The AI reasoning engine references these verified forensic methodologies during evidence synthesis.
            </p>

            <div className="space-y-3 pt-2">
              {ragDocs.map(doc => (
                <div key={doc.id} className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1.5 text-xs font-mono">
                  <div className="text-cyan-300 font-bold">{doc.title}</div>
                  <div className="text-[10px] text-slate-400">
                    Source: {doc.source} ({doc.version})
                  </div>
                  <div className="text-slate-300 text-[11px] leading-relaxed line-clamp-4">
                    {doc.snippet}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
