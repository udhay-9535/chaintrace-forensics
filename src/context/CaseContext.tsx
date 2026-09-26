import React, { createContext, useContext, useState, useEffect } from 'react';
import { InvestigationCase } from '../types';
import { api } from '../services/api';

interface CaseContextType {
  activeCases: InvestigationCase[];
  selectedCaseId: string | null;
  setSelectedCaseId: (id: string | null) => void;
  refreshCases: () => Promise<void>;
  pinTargetToCase: (caseId: string, type: 'address' | 'transaction' | 'cluster' | 'entity', value: string, title?: string) => Promise<boolean>;
  activeToast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const CaseContext = createContext<CaseContextType | undefined>(undefined);

export const CaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeCases, setActiveCases] = useState<InvestigationCase[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>('case_cfd_2026_089');
  const [activeToast, setActiveToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const refreshCases = async () => {
    try {
      const data = await api.getCases();
      setActiveCases(data);
      if (!selectedCaseId && data.length > 0) {
        setSelectedCaseId(data[0].id);
      }
    } catch (err) {
      console.error('Failed to load cases:', err);
    }
  };

  useEffect(() => {
    refreshCases();
  }, []);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setActiveToast({ message, type });
    setTimeout(() => {
      setActiveToast(null);
    }, 4000);
  };

  const pinTargetToCase = async (
    caseId: string,
    type: 'address' | 'transaction' | 'cluster' | 'entity',
    value: string,
    title?: string
  ): Promise<boolean> => {
    try {
      const targetCase = activeCases.find(c => c.id === caseId);
      if (!targetCase) throw new Error('Target case not found');

      // Update case lists
      const updates: Partial<InvestigationCase> = {};
      if (type === 'address' && !targetCase.targetAddresses.includes(value)) {
        updates.targetAddresses = [...targetCase.targetAddresses, value];
      } else if (type === 'transaction' && !targetCase.targetTxids.includes(value)) {
        updates.targetTxids = [...targetCase.targetTxids, value];
      } else if (type === 'entity' && !targetCase.targetEntities.includes(value)) {
        updates.targetEntities = [...targetCase.targetEntities, value];
      }

      await api.updateCase(caseId, updates);

      // Add as evidence record
      await api.addEvidence(caseId, {
        title: title || `Target ${type.toUpperCase()}: ${value.substring(0, 16)}...`,
        description: `Pinned from active investigation session to Case ${targetCase.caseNumber}`,
        type: type,
        dataReference: value
      });

      showToast(`Successfully pinned ${type} to Case ${targetCase.caseNumber}`, 'success');
      await refreshCases();
      return true;
    } catch (err: any) {
      showToast(err.message || 'Failed to pin target to case', 'error');
      return false;
    }
  };

  return (
    <CaseContext.Provider
      value={{
        activeCases,
        selectedCaseId,
        setSelectedCaseId,
        refreshCases,
        pinTargetToCase,
        activeToast,
        showToast
      }}
    >
      {children}
      {activeToast && (
        <div
          id="global-toast-notification"
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-2xl border transition-all duration-300 text-sm font-medium ${
            activeToast.type === 'success'
              ? 'bg-slate-900 border-emerald-500/50 text-emerald-300'
              : activeToast.type === 'error'
              ? 'bg-slate-900 border-rose-500/50 text-rose-300'
              : 'bg-slate-900 border-cyan-500/50 text-cyan-300'
          }`}
        >
          <div
            className={`w-2 h-2 rounded-full ${
              activeToast.type === 'success'
                ? 'bg-emerald-400 animate-ping'
                : activeToast.type === 'error'
                ? 'bg-rose-400'
                : 'bg-cyan-400'
            }`}
          />
          <span>{activeToast.message}</span>
        </div>
      )}
    </CaseContext.Provider>
  );
};

export const useCase = () => {
  const context = useContext(CaseContext);
  if (!context) {
    throw new Error('useCase must be used within a CaseProvider');
  }
  return context;
};
