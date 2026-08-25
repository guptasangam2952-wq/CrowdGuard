import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { TrendingUp, Activity } from 'lucide-react';
import { useHub } from '../context/HubContext';
import { useTheme } from '../context/ThemeContext';

interface ChartPoint {
  time: string;
  crowdCount: number;
  crowdDensity: number;
  riskScore: number;
  surgeDetected: boolean;
}

export const TrendChart: React.FC = () => {
  const { selectedLocation, selectedLocationId, historyReadings } = useHub();
  const { isDark } = useTheme();

  const rawHistory = historyReadings[selectedLocationId] || [];

  const data: ChartPoint[] = rawHistory.map((reading) => {
    const d = new Date(reading.timestamp);
    const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return {
      time: timeStr,
      crowdCount: reading.crowdCount,
      crowdDensity: reading.crowdDensity,
      riskScore: reading.riskScore,
      surgeDetected: reading.surgeDetected,
    };
  });

  const capacity = selectedLocation?.zoneCapacity || 100;

  return (
    <div className="glass-panel rounded-3xl p-5 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 border border-blue-400/40 text-blue-500 dark:text-blue-400 shadow-sm">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-wide">REAL-TIME CROWD DENSITY & MOVEMENT TELEMETRY</h3>
            <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">
              Live Rolling Time-Series for <strong className="text-blue-600 dark:text-blue-400">{selectedLocation?.locationName || 'Selected Location'}</strong> (Capacity: {capacity})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold bg-slate-100 dark:bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-300">
            <span className="w-3 h-3 rounded-full bg-blue-500 shadow-sm" />
            <span>Crowd Count</span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-300">
            <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-sm" />
            <span>Density Rate %</span>
          </div>
          <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400">
            <span className="w-3 h-1 bg-red-500 rounded" />
            <span>High Alert (50)</span>
          </div>
        </div>
      </div>

      {/* Recharts Container */}
      <div className="h-64 sm:h-72 w-full">
        {data.length < 2 ? (
          <div className="h-full w-full flex flex-col items-center justify-center text-slate-400 text-xs">
            <Activity className="w-7 h-7 mb-2 animate-pulse text-blue-500" />
            <span className="font-semibold text-slate-600 dark:text-slate-300">Streaming real-time SignalR telemetry points...</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="countGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="densityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'} vertical={false} />

              <XAxis
                dataKey="time"
                stroke={isDark ? '#94a3b8' : '#64748b'}
                tick={{ fill: isDark ? '#cbd5e1' : '#475569', fontSize: 11, fontWeight: '600' }}
                tickLine={false}
              />

              <YAxis
                yAxisId="left"
                stroke="#3b82f6"
                tick={{ fill: isDark ? '#93c5fd' : '#2563eb', fontSize: 11, fontWeight: '600' }}
                domain={[0, capacity]}
                tickLine={false}
              />

              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#10b981"
                tick={{ fill: isDark ? '#6ee7b7' : '#059669', fontSize: 11, fontWeight: '600' }}
                domain={[0, 100]}
                unit="%"
                tickLine={false}
              />

              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const countVal = payload.find((p) => p.dataKey === 'crowdCount')?.value;
                    const densityVal = payload.find((p) => p.dataKey === 'crowdDensity')?.value;
                    const isSurge = payload[0]?.payload?.surgeDetected;

                    return (
                      <div className="glass-panel p-3 rounded-2xl text-xs space-y-1.5 shadow-2xl border border-blue-500/40">
                        <div className="font-mono text-slate-500 dark:text-slate-400 font-bold border-b border-white/10 pb-1 flex items-center justify-between">
                          <span>{label}</span>
                          {isSurge && <span className="px-2 py-0.5 rounded bg-red-500/30 text-red-300 text-[10px] font-black animate-pulse">SURGE</span>}
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-blue-500 dark:text-blue-400 font-bold">Crowd Count:</span>
                          <span className="font-mono font-extrabold text-slate-900 dark:text-white">{countVal} / {capacity}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-emerald-500 dark:text-emerald-400 font-bold">Density Rate:</span>
                          <span className="font-mono font-extrabold text-slate-900 dark:text-white">{densityVal}%</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />

              {/* Threshold Lines */}
              <ReferenceLine yAxisId="left" y={50} stroke="#f97316" strokeDasharray="4 4" strokeWidth={1.5} label={{ value: 'High Density (50)', fill: '#f97316', fontSize: 10, position: 'insideTopLeft' }} />
              <ReferenceLine yAxisId="left" y={80} stroke="#ef4444" strokeDasharray="4 4" strokeWidth={1.5} label={{ value: 'Critical Surge (80)', fill: '#ef4444', fontSize: 10, position: 'insideTopRight' }} />

              <Area
                yAxisId="left"
                type="monotone"
                dataKey="crowdCount"
                stroke="#3b82f6"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#countGradient)"
                name="Crowd Count"
                isAnimationActive={false}
              />

              <Line
                yAxisId="right"
                type="monotone"
                dataKey="crowdDensity"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ r: 2, fill: '#10b981' }}
                name="Density Rate %"
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
