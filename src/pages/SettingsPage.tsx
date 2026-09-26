import React, { useState } from 'react';
import { Settings, Sliders, Shield, Database, Save, Check } from 'lucide-react';
import { useCase } from '../context/CaseContext';

export const SettingsPage: React.FC = () => {
  const { showToast } = useCase();
  const [minClusterSize, setMinClusterSize] = useState<number>(2);
  const [coinJoinThreshold, setCoinJoinThreshold] = useState<number>(3);
  const [riskThreshold, setRiskThreshold] = useState<number>(60);
  const [defaultCurrency, setDefaultCurrency] = useState<string>('USD');
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    showToast('Forensic engine settings updated successfully', 'success');
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div id="settings-page" className="p-6 space-y-6 max-w-4xl mx-auto animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800">
            ENGINE CALIBRATION
          </span>
        </div>
        <h1 className="text-2xl font-bold text-slate-100">Forensic Platform Settings</h1>
        <p className="text-xs text-slate-400">
          Configure heuristic thresholds, CoinJoin exclusion parameters, and investigative report formatting.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span>Heuristic Parameters</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <label className="block font-semibold text-slate-200">
                Minimum Inputs for H1 Co-Spending
              </label>
              <input
                type="number"
                min={2}
                max={10}
                value={minClusterSize}
                onChange={e => setMinClusterSize(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-cyan-400"
              />
              <p className="text-[11px] text-slate-500">Minimum number of distinct inputs required to trigger DSU cluster union.</p>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <label className="block font-semibold text-slate-200">
                CoinJoin Equal Output Threshold
              </label>
              <input
                type="number"
                min={2}
                max={20}
                value={coinJoinThreshold}
                onChange={e => setCoinJoinThreshold(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-cyan-400"
              />
              <p className="text-[11px] text-slate-500">Number of identical value outputs required to trigger CoinJoin exclusion.</p>
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-800">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Shield className="w-4 h-4 text-rose-400" />
            <span>Risk Scoring Thresholds</span>
          </h3>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2 text-xs">
            <div className="flex justify-between">
              <label className="font-semibold text-slate-200">High Risk Alert Threshold: {riskThreshold}/100</label>
              <span className="font-mono text-cyan-400 font-bold">{riskThreshold} pts</span>
            </div>
            <input
              type="range"
              min={30}
              max={90}
              value={riskThreshold}
              onChange={e => setRiskThreshold(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-800">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold rounded-xl transition shadow-lg shadow-cyan-500/20"
          >
            {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{isSaved ? 'Settings Saved' : 'Save Engine Calibration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
