import React from 'react';
import { RiskLevel } from '../../types';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

interface RiskBadgeProps {
  score?: number;
  level?: RiskLevel;
  showScore?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  score = 10,
  level = 'Low',
  showScore = true,
  size = 'md'
}) => {
  // Determine level if score provided
  let effectiveLevel = level;
  if (score >= 81) effectiveLevel = 'Critical';
  else if (score >= 61) effectiveLevel = 'High';
  else if (score >= 41) effectiveLevel = 'Elevated';
  else if (score >= 21) effectiveLevel = 'Moderate';
  else effectiveLevel = 'Low';

  const getColorClasses = () => {
    switch (effectiveLevel) {
      case 'Critical':
        return 'bg-rose-950/60 border-rose-500/50 text-rose-400';
      case 'High':
        return 'bg-orange-950/60 border-orange-500/50 text-orange-400';
      case 'Elevated':
        return 'bg-amber-950/60 border-amber-500/50 text-amber-400';
      case 'Moderate':
        return 'bg-blue-950/60 border-blue-500/50 text-blue-400';
      default:
        return 'bg-emerald-950/60 border-emerald-500/50 text-emerald-400';
    }
  };

  const getIcon = () => {
    switch (effectiveLevel) {
      case 'Critical':
      case 'High':
        return <ShieldAlert className="w-3.5 h-3.5" />;
      case 'Elevated':
      case 'Moderate':
        return <AlertTriangle className="w-3.5 h-3.5" />;
      default:
        return <ShieldCheck className="w-3.5 h-3.5" />;
    }
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-semibold'
  };

  return (
    <span
      id={`risk-badge-${effectiveLevel.toLowerCase()}`}
      className={`inline-flex items-center rounded-md border shadow-sm ${getColorClasses()} ${sizeClasses[size]}`}
      title={`Forensic Risk Score: ${score}/100 (${effectiveLevel})`}
    >
      {getIcon()}
      <span>{effectiveLevel}</span>
      {showScore && (
        <span className="opacity-80 text-[10px] font-mono ml-0.5 bg-black/30 px-1 py-0.2 rounded">
          {score}/100
        </span>
      )}
    </span>
  );
};
