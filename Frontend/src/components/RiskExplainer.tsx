import React from 'react';
import { Cpu, Layers } from 'lucide-react';
import { useRiskEvents } from '../hooks/useRiskEvents';
import { useHub } from '../context/HubContext';

export const RiskExplainer: React.FC = () => {
  const { selectedLocation, selectedReading } = useHub();
  const { selectedRiskEvent } = useRiskEvents();

  const densityScore = selectedRiskEvent?.densityScore ?? (selectedReading ? Number((selectedReading.riskScore * 0.4).toFixed(1)) : 2.0);
  const surgeScore = selectedRiskEvent?.surgeScore ?? (selectedReading?.surgeDetected ? Number((selectedReading.riskScore * 0.25).toFixed(1)) : 0);
  const movementScore = selectedRiskEvent?.movementScore ?? (selectedReading?.movementAnomaly ? Number((selectedReading.riskScore * 0.20).toFixed(1)) : 0);
  const zoneCapacityScore = selectedRiskEvent?.zoneCapacityScore ?? (selectedReading ? Number((selectedReading.riskScore * 0.15).toFixed(1)) : 1.0);
  const finalRiskScore = selectedRiskEvent?.finalRiskScore ?? selectedReading?.riskScore ?? 5.0;

  return (
    <div className="glass-panel rounded-3xl p-5 flex flex-col justify-between h-full shadow-xl">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/20 border border-purple-400/40 text-purple-600 dark:text-purple-400 shadow-sm">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-wide">EXPLAINABLE AI RISK CALCULATION</h3>
              <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">
                Backed by SQL Server RiskEvents table for <strong className="text-purple-600 dark:text-purple-300">{selectedLocation?.locationName.split(' - ')[0] || 'Zone'}</strong>
              </p>
            </div>
          </div>

          <div className="text-right bg-slate-100 dark:bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-mono">
              Event #{selectedRiskEvent?.riskEventId || 'Latest'}
            </span>
            <span className="text-sm font-black text-purple-600 dark:text-purple-300 font-mono">
              Score: {finalRiskScore}/100
            </span>
          </div>
        </div>

        {/* 4 Factor Progress Bars Grid */}
        <div className="space-y-3 mb-4">
          {/* 1. Density Score */}
          <div className="glass-panel-subtle p-3.5 rounded-2xl">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-900 dark:text-white font-bold flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm" />
                Crowd Density Factor (Weight: 40%)
              </span>
              <strong className="text-blue-600 dark:text-blue-300 font-mono text-sm">{densityScore} pts</strong>
            </div>
            <div className="h-2 w-full bg-slate-200 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-300 dark:border-white/10">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${Math.max(4, Math.min(100, (densityScore / 40) * 100))}%` }}
              />
            </div>
          </div>

          {/* 2. Surge Velocity Score */}
          <div className="glass-panel-subtle p-3.5 rounded-2xl">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-900 dark:text-white font-bold flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm" />
                Surge Velocity Factor (Weight: 25%)
              </span>
              <strong className={`font-mono text-sm ${surgeScore > 0 ? 'text-red-600 dark:text-red-300' : 'text-slate-400'}`}>
                {surgeScore} pts
              </strong>
            </div>
            <div className="h-2 w-full bg-slate-200 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-300 dark:border-white/10">
              <div
                className="h-full bg-red-500 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${Math.max(4, Math.min(100, (surgeScore / 25) * 100))}%` }}
              />
            </div>
          </div>

          {/* 3. Movement Anomaly Score */}
          <div className="glass-panel-subtle p-3.5 rounded-2xl">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-900 dark:text-white font-bold flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-sm" />
                Movement Anomaly / Turbulence (Weight: 20%)
              </span>
              <strong className={`font-mono text-sm ${movementScore > 0 ? 'text-orange-600 dark:text-orange-300' : 'text-slate-400'}`}>
                {movementScore} pts
              </strong>
            </div>
            <div className="h-2 w-full bg-slate-200 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-300 dark:border-white/10">
              <div
                className="h-full bg-orange-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(4, Math.min(100, (movementScore / 20) * 100))}%` }}
              />
            </div>
          </div>

          {/* 4. Zone Capacity Score */}
          <div className="glass-panel-subtle p-3.5 rounded-2xl">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-900 dark:text-white font-bold flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm" />
                Zone Capacity Saturation (Weight: 15%)
              </span>
              <strong className="text-emerald-600 dark:text-emerald-300 font-mono text-sm">{zoneCapacityScore} pts</strong>
            </div>
            <div className="h-2 w-full bg-slate-200 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-300 dark:border-white/10">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${Math.max(4, Math.min(100, (zoneCapacityScore / 15) * 100))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Mathematical Model Formula Callout */}
        <div className="p-3.5 rounded-2xl bg-purple-500/10 dark:bg-purple-950/50 border border-purple-500/20 dark:border-purple-400/30 text-xs">
          <div className="font-extrabold text-purple-700 dark:text-purple-200 mb-1 flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-600 dark:text-purple-300" />
            <span>Multi-Factor Risk Aggregation Formula</span>
          </div>
          <p className="font-mono text-xs text-purple-900 dark:text-purple-100 leading-relaxed font-bold">
            FinalRiskScore = Density(40%) + Surge(25%) + Movement(20%) + Capacity(15%)
          </p>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between font-medium">
        <span>Transparent Explainability (XAI)</span>
        <span>Persisted in SQL Server</span>
      </div>
    </div>
  );
};
