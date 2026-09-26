import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';

interface TaintDecayChartProps {
  decayData?: Array<{
    hop: number;
    taintPercentage: number;
    volumeSats: number;
    entityCount: number;
  }>;
  methodology: string;
}

export const TaintDecayChart: React.FC<TaintDecayChartProps> = ({ decayData, methodology }) => {
  const chartData = (decayData && decayData.length > 0)
    ? decayData.map(d => ({
        name: d.hop === 0 ? 'Genesis (Origin)' : `Hop #${d.hop}`,
        taint: d.taintPercentage,
        btc: Number((d.volumeSats / 1e8).toFixed(4)),
        entities: d.entityCount
      }))
    : [
        { name: 'Genesis (Origin)', taint: 100, btc: 4.85, entities: 1 },
        { name: 'Hop #1', taint: 95, btc: 4.00, entities: 2 },
        { name: 'Hop #2', taint: 80, btc: 3.00, entities: 3 },
        { name: 'Hop #3', taint: 68, btc: 1.00, entities: 5 },
        { name: 'Hop #4', taint: 48, btc: 0.55, entities: 8 }
      ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-rose-400 bg-rose-950/70 px-2 py-0.5 rounded border border-rose-800">
              MATHEMATICAL DECAY CURVE
            </span>
            <span className="text-[10px] font-mono text-indigo-300 bg-indigo-950/70 px-2 py-0.5 rounded border border-indigo-800">
              {methodology}
            </span>
          </div>
          <h3 className="text-base font-bold text-slate-100 mt-1">Taint Dissipation & Volume Dispersal</h3>
        </div>

        <div className="text-xs font-mono text-slate-400">
          Taint Rate: <strong className="text-rose-400">Exponential Poisson Decay</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Taint Percentage Decay */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-300 font-bold">Residual Taint Retention (%)</span>
            <span className="text-rose-400 font-bold">0% &rarr; 100%</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="taintGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                  formatter={(val: any) => [`${val}%`, 'Taint Retention']}
                />
                <Area type="monotone" dataKey="taint" stroke="#f43f5e" strokeWidth={2.5} fillOpacity={1} fill="url(#taintGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Volume Dispersal (BTC) */}
        <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-300 font-bold">Active Traced Volume (BTC)</span>
            <span className="text-emerald-400 font-bold">Downstream Dispersal</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                  formatter={(val: any) => [`${val} BTC`, 'Traced Volume']}
                />
                <Bar dataKey="btc" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
