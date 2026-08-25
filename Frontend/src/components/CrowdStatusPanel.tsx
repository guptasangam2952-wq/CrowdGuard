import React from 'react';
import { Users, Gauge, AlertTriangle, Activity, Zap, ShieldCheck, ShieldAlert, TrendingUp } from 'lucide-react';
import { useHub } from '../context/HubContext';
import { RiskLevel } from '../types/contracts';

export const CrowdStatusPanel: React.FC = () => {
  const { selectedLocation, selectedReading } = useHub();

  const count = selectedReading?.crowdCount ?? 15;
  const capacity = selectedLocation?.zoneCapacity ?? 100;
  const density = selectedReading?.crowdDensity ?? Number(((count / capacity) * 100).toFixed(1));
  const riskLevel: RiskLevel = selectedReading?.riskLevel ?? 'NORMAL';
  const riskScore = selectedReading?.riskScore ?? 5.0;
  const surge = selectedReading?.surgeDetected ?? false;
  const movement = selectedReading?.movementAnomaly ?? false;
  const capacityPercent = Math.min(100, Math.round((count / capacity) * 100));

  const getRiskTheme = (level: RiskLevel) => {
    switch (level) {
      case 'CRITICAL':
        return {
          bg: 'bg-red-500/15 dark:bg-red-500/25',
          border: 'border-red-500/40 dark:border-red-500/60',
          text: 'text-red-600 dark:text-red-400',
          badgeBg: 'bg-red-500/20 dark:bg-red-500/30 text-red-700 dark:text-red-300 border-red-500/40 dark:border-red-500/60',
          glow: 'glow-red',
          label: 'CRITICAL HAZARD',
        };
      case 'HIGH':
        return {
          bg: 'bg-orange-500/15 dark:bg-orange-500/25',
          border: 'border-orange-500/40 dark:border-orange-500/60',
          text: 'text-orange-600 dark:text-orange-400',
          badgeBg: 'bg-orange-500/20 dark:bg-orange-500/30 text-orange-700 dark:text-orange-300 border-orange-500/40 dark:border-orange-500/60',
          glow: 'glow-amber',
          label: 'HIGH RISK',
        };
      case 'MODERATE':
        return {
          bg: 'bg-amber-500/15 dark:bg-amber-500/25',
          border: 'border-amber-500/40 dark:border-amber-500/60',
          text: 'text-amber-600 dark:text-amber-400',
          badgeBg: 'bg-amber-500/20 dark:bg-amber-500/30 text-amber-700 dark:text-amber-300 border-amber-500/40 dark:border-amber-500/60',
          glow: 'glow-amber',
          label: 'MODERATE CAUTION',
        };
      case 'NORMAL':
      default:
        return {
          bg: 'bg-emerald-500/15 dark:bg-emerald-500/20',
          border: 'border-emerald-500/40 dark:border-emerald-500/50',
          text: 'text-emerald-600 dark:text-emerald-300',
          badgeBg: 'bg-emerald-500/20 dark:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border-emerald-400/50',
          glow: 'glow-green',
          label: 'CROWD LEVEL NORMAL',
        };
    }
  };

  const theme = getRiskTheme(riskLevel);

  return (
    <div className="glass-panel rounded-3xl p-5 flex flex-col justify-between h-full shadow-xl">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 border border-blue-400/40 text-blue-500 dark:text-blue-400 shadow-sm">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-wide">ZONE CROWD TELEMETRY</h3>
              <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">SignalR Real-Time Telemetry Stream</p>
            </div>
          </div>

          <div className={`px-3 py-1.5 rounded-full text-xs font-extrabold border tracking-wider flex items-center gap-1.5 shadow-sm ${theme.badgeBg}`}>
            {riskLevel === 'NORMAL' ? (
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-300" />
            ) : (
              <ShieldAlert className="w-4 h-4 animate-pulse" />
            )}
            <span>{theme.label}</span>
          </div>
        </div>

        {/* 3 Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          {/* 1. Crowd Count */}
          <div className="glass-panel-subtle p-3.5 rounded-2xl relative overflow-hidden">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              <span>Crowd Count</span>
              <Users className="w-4 h-4 text-blue-500 dark:text-blue-400" />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">
              {count}
              <span className="text-xs text-slate-500 dark:text-slate-300 font-sans ml-1">{count === 1 ? 'person' : 'people'}</span>
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-300 flex items-center gap-1">
              <span>Cap: {capacity}</span>
              <span className="text-slate-400">·</span>
              <span className="text-blue-600 dark:text-blue-400 font-bold">{capacityPercent}% full</span>
            </div>
          </div>

          {/* 2. Crowd Density */}
          <div className="glass-panel-subtle p-3.5 rounded-2xl relative overflow-hidden">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              <span>Density Rate</span>
              <Gauge className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">
              {density}
              <span className="text-xs text-slate-500 dark:text-slate-300 font-sans ml-1">%</span>
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-300 flex items-center gap-1">
              <span>Threshold: <strong className="text-slate-700 dark:text-slate-200">50% High</strong></span>
            </div>
          </div>

          {/* 3. Risk Score */}
          <div className={`p-3.5 rounded-2xl border ${theme.bg} ${theme.border} relative overflow-hidden`}>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-white mb-1">
              <span>Risk Score</span>
              <AlertTriangle className={`w-4 h-4 ${theme.text}`} />
            </div>
            <div className={`text-3xl font-extrabold tracking-tight font-mono ${theme.text} ${theme.glow}`}>
              {riskScore}
              <span className="text-xs opacity-80 font-sans ml-1">/ 100</span>
            </div>
            <div className="mt-1 text-xs font-medium flex items-center gap-1">
              <span>Status: <strong>{riskLevel}</strong></span>
            </div>
          </div>
        </div>

        {/* Capacity Progress Bar */}
        <div className="glass-panel-subtle p-4 rounded-2xl mb-4">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-700 dark:text-slate-200 font-bold">Zone Capacity Occupancy</span>
            <span className="text-slate-900 dark:text-white font-mono font-bold">{count} / {capacity} ({capacityPercent}%)</span>
          </div>
          <div className="h-3.5 w-full bg-slate-200 dark:bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-300 dark:border-white/15">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                capacityPercent > 80
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 shadow-sm'
                  : capacityPercent > 50
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                  : capacityPercent > 20
                  ? 'bg-gradient-to-r from-blue-400 to-amber-400'
                  : 'bg-gradient-to-r from-blue-500 to-emerald-500'
              }`}
              style={{ width: `${Math.max(3, Math.min(100, capacityPercent))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Anomaly & Status Tags Bottom Row */}
      <div className="pt-3 border-t border-slate-200 dark:border-white/10">
        <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300 uppercase tracking-wider mb-2">
          Safety State & Behavioral Flags
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {/* Surge Flag */}
          <div
            className={`p-3 rounded-2xl border flex items-center gap-2.5 transition-all ${
              surge
                ? 'bg-red-500/20 dark:bg-red-500/30 border-red-500/50 text-red-700 dark:text-red-200 animate-pulse-glow shadow-sm'
                : 'glass-panel-subtle text-slate-600 dark:text-slate-300'
            }`}
          >
            <Zap className={`w-5 h-5 ${surge ? 'text-red-500 dark:text-red-400' : 'text-slate-400'}`} />
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">{surge ? '🚨 CRITICAL SURGE' : 'SURGE: CLEAR'}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-300">{surge ? 'Density >80 people' : 'Normal crowd flux (≤20)'}</div>
            </div>
          </div>

          {/* Movement Anomaly Flag */}
          <div
            className={`p-3 rounded-2xl border flex items-center gap-2.5 transition-all ${
              movement
                ? 'bg-orange-500/20 dark:bg-orange-500/30 border-orange-500/50 text-orange-700 dark:text-orange-200 animate-pulse-glow shadow-sm'
                : 'glass-panel-subtle text-slate-600 dark:text-slate-300'
            }`}
          >
            <TrendingUp className={`w-5 h-5 ${movement ? 'text-orange-500 dark:text-orange-400' : 'text-slate-400'}`} />
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">{movement ? '⚠️ HIGH DENSITY' : 'FLOW: STEADY'}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-300">{movement ? 'Density >50 people' : 'Laminar crowd flow'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
