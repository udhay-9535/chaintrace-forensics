import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { Briefcase, Plus, Check, X, ShieldAlert } from 'lucide-react';

interface AddToCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: 'address' | 'transaction' | 'cluster' | 'entity';
  targetValue: string;
  targetTitle?: string;
}

export const AddToCaseModal: React.FC<AddToCaseModalProps> = ({
  isOpen,
  onClose,
  targetType,
  targetValue,
  targetTitle
}) => {
  const { activeCases, pinTargetToCase } = useCase();
  const [selectedCaseId, setSelectedCaseId] = useState<string>(activeCases[0]?.id || '');
  const [customNote, setCustomNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCaseId) return;

    setIsSubmitting(true);
    const success = await pinTargetToCase(
      selectedCaseId,
      targetType,
      targetValue,
      customNote || targetTitle
    );
    setIsSubmitting(false);
    if (success) {
      onClose();
    }
  };

  return (
    <div
      id="add-to-case-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in"
    >
      <div
        id="add-to-case-modal"
        className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">Pin Evidence to Case</h3>
              <p className="text-xs text-slate-400">Attach target forensic artifact to active investigation</p>
            </div>
          </div>
          <button
            id="close-add-to-case-modal-btn"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">TARGET ARTIFACT</label>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold uppercase text-cyan-400">{targetType}</span>
                <span className="text-[10px] font-mono text-slate-500">FORENSIC REFERENCE</span>
              </div>
              <p className="text-xs font-mono text-slate-200 break-all">{targetValue}</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Select Investigation Case
            </label>
            <select
              id="select-case-dropdown"
              value={selectedCaseId}
              onChange={e => setSelectedCaseId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition"
              required
            >
              {activeCases.map(c => (
                <option key={c.id} value={c.id}>
                  {c.caseNumber} - {c.title} ({c.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Investigator Evidence Note (Optional)
            </label>
            <textarea
              id="case-evidence-custom-note"
              rows={3}
              value={customNote}
              onChange={e => setCustomNote(e.target.value)}
              placeholder="e.g., Target address identified as intermediate 2-hop transit node receiving 4.0 BTC from ransomware genesis drain."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
            <button
              id="cancel-add-to-case-btn"
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              id="submit-add-to-case-btn"
              type="submit"
              disabled={isSubmitting || !selectedCaseId}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-slate-900 bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-md transition disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Attaching...</span>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Attach Evidence</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
