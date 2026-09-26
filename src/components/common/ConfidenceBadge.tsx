import React from 'react';
import { ConfidenceLevel } from '../../types';
import { CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';

interface ConfidenceBadgeProps {
  confidence?: ConfidenceLevel;
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({ confidence = 'MEDIUM' }) => {
  const getStyles = () => {
    switch (confidence) {
      case 'VERIFIED':
        return 'bg-emerald-900/40 border-emerald-500/40 text-emerald-300';
      case 'HIGH':
        return 'bg-cyan-900/40 border-cyan-500/40 text-cyan-300';
      case 'MEDIUM':
        return 'bg-amber-900/40 border-amber-500/40 text-amber-300';
      default:
        return 'bg-slate-800 border-slate-700 text-slate-400';
    }
  };

  return (
    <span
      id={`confidence-badge-${confidence.toLowerCase()}`}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono uppercase tracking-wider border ${getStyles()}`}
    >
      {confidence === 'VERIFIED' ? (
        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
      ) : confidence === 'HIGH' ? (
        <Sparkles className="w-3 h-3 text-cyan-400" />
      ) : (
        <HelpCircle className="w-3 h-3 text-amber-400" />
      )}
      <span>{confidence} CONFIDENCE</span>
    </span>
  );
};
