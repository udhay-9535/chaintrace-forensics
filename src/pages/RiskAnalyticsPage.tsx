import React, { useState } from 'react';
import { api } from '../services/api';
import { AddressRiskProfile } from '../types';
import { 
  ShieldAlert, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  ExternalLink, 
  Layers, 
  Sparkles,
  Loader2,
  FileCheck
} from 'lucide-react';
import { RiskBadge } from '../components/common/RiskBadge';
import { useNavigate } from 'react-router-dom';

export const RiskAnalyticsPage: React.FC = () => {
  const [addressInput, setAddressInput] = useState<string>(
    '1LazarusHeistVictimDrain99x8a7b6c5d4e\nbc1qwasabicoinjoincoordinator9988776655\n1BinanceHotWalletCustody0123456789abc'
  );
  const [results, setResults] = useState<{ address: string; profile: AddressRiskProfile }[]>([]);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    const addrs = addressInput
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    if (addrs.length === 0) return;

    setIsScanning(true);
    try {
      const scanResults = await Promise.all(
        addrs.map(async addr => {
          try {
            const profile = await api.getAddressRisk(addr);
            return { address: addr, profile };
          } catch {
            return null;
          }
        })
      );
      setResults(scanResults.filter(Boolean) as any);
    } catch (err) {
      console.error('Batch scan failed:', err);
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div id="risk-analytics-page" className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-rose-400 bg-rose-950/70 px-2 py-0.5 rounded border border-rose-800">
            COMPLIANCE & SANCTIONS ENGINE
          </span>
          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
            12-FACTOR EXPLAINABLE SCORING
          </span>
        </div>
        <h1 className="text-2xl font-bold text-slate-100">Automated Risk & Threat Analytics</h1>
        <p className="text-xs text-slate-400">
          Continuous AML/CFT compliance screening, OFAC sanctions matching, mixer taint calculation, and heuristic risk scoring.
        </p>
      </div>

      {/* Batch Scanner Card */}
      <form onSubmit={handleScan} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1.5">
            Batch Address Risk Scanner (Enter one Bitcoin address per line)
          </label>
          <textarea
            id="batch-risk-address-input"
            rows={4}
            value={addressInput}
            onChange={e => setAddressInput(e.target.value)}
            className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            placeholder="1Lazarus...\nbc1q..."
            required
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <span className="text-xs font-mono text-slate-500">
            Scans OFAC lists, CoinJoin coordinator heuristics, and darknet databases
          </span>

          <button
            id="start-batch-scan-btn"
            type="submit"
            disabled={isScanning}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-rose-500/20 disabled:opacity-50"
          >
            {isScanning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Screening Addresses...</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4" />
                <span>Run Batch Forensic Scan</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Results Table */}
      {results.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl space-y-4">
          <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100">
              Forensic Risk Assessment Results ({results.length})
            </h3>
            <span className="text-xs font-mono text-slate-400">Explainable Scores</span>
          </div>

          <div className="divide-y divide-slate-800/80">
            {results.map((res, idx) => (
              <div
                key={idx}
                className="p-5 hover:bg-slate-850/50 transition space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <span className="text-[10px] font-mono text-slate-500">TARGET ADDRESS #{idx + 1}</span>
                    <button
                      onClick={() => navigate(`/investigate/address?q=${encodeURIComponent(res.address)}`)}
                      className="text-sm font-mono font-bold text-cyan-400 hover:underline hover:text-cyan-300 break-all text-left block"
                    >
                      {res.address}
                    </button>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <RiskBadge score={res.profile.score} level={res.profile.level} size="lg" />
                    <button
                      onClick={() => navigate(`/investigate/address?q=${encodeURIComponent(res.address)}`)}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Factors */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-slate-800/60">
                  {res.profile.factors.map((f, fIdx) => (
                    <div
                      key={fIdx}
                      className="p-2.5 bg-slate-950 rounded-lg border border-slate-800/80 flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-300 truncate pr-2">{f.name}</span>
                      <span className="font-mono text-rose-400 font-bold shrink-0">+{f.weight} pts</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
