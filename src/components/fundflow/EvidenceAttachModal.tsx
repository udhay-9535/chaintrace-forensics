import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { InvestigationCase, FundFlowAnalysisResult } from '../../types';
import { X, ShieldCheck, FileCheck, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

interface EvidenceAttachModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: FundFlowAnalysisResult;
}

export const EvidenceAttachModal: React.FC<EvidenceAttachModalProps> = ({ isOpen, onClose, result }) => {
  const [cases, setCases] = useState<InvestigationCase[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle(`Fund Flow Trace: ${result.source.substring(0, 8)}... -> ${result.destination ? result.destination.substring(0, 8) + '...' : 'Downstream Tree'}`);
      setNotes(`Automated forensic fund flow trace (${result.methodology}) spanning ${result.shortestPathHops || result.pathsFound.length} hops. Taint retention: ${result.taintPercentage}%. Total volume: ${(result.tracedVolumeSats / 1e8).toFixed(4)} BTC.`);
      setIsSuccess(false);
      setErrorMessage(null);

      // Load cases
      api.getCases()
        .then(data => {
          setCases(data);
          if (data.length > 0) {
            setSelectedCaseId(data[0].id);
          }
        })
        .catch(err => {
          console.error('Failed to load cases:', err);
        });
    }
  }, [isOpen, result]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCaseId) {
      setErrorMessage('Please select an active investigation case');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      await api.addEvidence(selectedCaseId, {
        title,
        description: notes,
        type: 'FUND_FLOW_TRACE',
        dataReference: JSON.stringify({
          source: result.source,
          destination: result.destination,
          methodology: result.methodology,
          hopsCount: result.shortestPathHops,
          taintPercentage: result.taintPercentage,
          volumeBtc: result.tracedVolumeSats / 1e8,
          timestamp: Date.now()
        })
      });

      setIsSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to attach evidence');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
              Attach Trace To Investigation Evidence
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSuccess ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
            <h4 className="text-base font-bold text-slate-100">Evidence Successfully Attached</h4>
            <p className="text-xs text-slate-400 font-mono">
              Cryptographic integrity hash stamped and linked to case record.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 font-mono">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
                Target Investigation Case
              </label>
              <select
                value={selectedCaseId}
                onChange={e => setSelectedCaseId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-400"
                required
              >
                {cases.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.caseNumber} - {c.title} ({c.priority} Priority)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
                Evidence Title
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-400"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
                Forensic Analyst Findings / SAR Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-400 resize-none"
              />
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold rounded-xl transition disabled:opacity-50 shadow-lg shadow-indigo-600/30"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Attaching...</span>
                  </>
                ) : (
                  <>
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>Attach Evidence</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
