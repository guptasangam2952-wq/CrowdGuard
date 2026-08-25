import React from 'react';
import { ShieldAlert, Volume2, VolumeX, Radio, Sparkles, Zap, ShieldCheck, AlertTriangle, Siren } from 'lucide-react';
import { useHub } from '../context/HubContext';
import { ThemeToggle } from './ThemeToggle';
import { ConnectionStatus, ScenarioKind } from '../types/contracts';

interface TopBarProps {
  onOpenScopeModal?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenScopeModal }) => {
  const { connectionStatus, isMuted, toggleMute, pendingAlerts, simulateScenario, selectedLocationId } = useHub();

  const getStatusBadge = (status: ConnectionStatus) => {
    switch (status) {
      case 'connected':
        return (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/30 dark:border-emerald-400/50 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold tracking-wide shadow-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 dark:bg-emerald-400"></span>
            </span>
            SYSTEM ONLINE
          </div>
        );
      case 'reconnecting':
        return (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 dark:bg-amber-500/20 border border-amber-500/30 dark:border-amber-400/50 text-amber-700 dark:text-amber-300 text-xs font-extrabold tracking-wide shadow-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500 dark:bg-amber-400"></span>
            </span>
            RECONNECTING
          </div>
        );
      case 'disconnected':
      default:
        return (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/15 dark:bg-rose-500/20 border border-rose-500/30 dark:border-rose-400/50 text-rose-700 dark:text-rose-300 text-xs font-extrabold tracking-wide shadow-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500"></span>
            OFFLINE
          </div>
        );
    }
  };

  const handleQuickScenario = (kind: ScenarioKind) => {
    simulateScenario(kind, selectedLocationId);
  };

  return (
    <header className="sticky top-0 z-30 w-full glass-panel border-b border-fuchsia-500/20 dark:border-fuchsia-500/30 px-4 sm:px-6 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Connection State */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 via-pink-600 to-purple-600 shadow-neon-magenta border border-white/20">
            <ShieldAlert className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white dark:glow-magenta">
                CROWD<span className="text-fuchsia-600 dark:text-fuchsia-400">GUARD</span> AI
              </span>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-fuchsia-500/15 dark:bg-fuchsia-500/25 text-fuchsia-700 dark:text-fuchsia-300 border border-fuchsia-500/30 dark:border-fuchsia-400/40">
                RIH-PS-015
              </span>
            </div>
            <p className="text-xs text-fuchsia-900 dark:text-fuchsia-200/80 font-medium">Disaster & Crowd Safety Operations Center</p>
          </div>
        </div>

        {/* Center: Live Alert Indicator & Quick Scenario Trigger Buttons */}
        <div className="hidden lg:flex items-center gap-2 bg-fuchsia-100/90 dark:bg-magenta-950/80 p-1.5 rounded-2xl border border-fuchsia-200 dark:border-fuchsia-500/30">
          <span className="text-[11px] font-bold text-fuchsia-900 dark:text-fuchsia-300 uppercase px-2">Demo:</span>
          <button
            onClick={() => handleQuickScenario('normal')}
            className="px-2.5 py-1 rounded-xl text-xs font-bold bg-emerald-500/15 dark:bg-emerald-500/20 hover:bg-emerald-500/25 dark:hover:bg-emerald-500/30 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 dark:border-emerald-500/40 transition-all flex items-center gap-1"
            title="Simulate Normal Crowd (120 ppl)"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Normal</span>
          </button>
          <button
            onClick={() => handleQuickScenario('high')}
            className="px-2.5 py-1 rounded-xl text-xs font-bold bg-amber-500/15 dark:bg-amber-500/20 hover:bg-amber-500/25 dark:hover:bg-amber-500/30 text-amber-800 dark:text-amber-300 border border-amber-500/30 dark:border-amber-500/40 transition-all flex items-center gap-1"
            title="Simulate High Crowd Density (640 ppl)"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>High Density</span>
          </button>
          <button
            onClick={() => handleQuickScenario('surge')}
            className="px-2.5 py-1 rounded-xl text-xs font-bold bg-orange-500/15 dark:bg-orange-500/20 hover:bg-orange-500/25 dark:hover:bg-orange-500/30 text-orange-800 dark:text-orange-300 border border-orange-500/30 dark:border-orange-500/40 transition-all flex items-center gap-1"
            title="Simulate Crowd Surge Influx"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Surge</span>
          </button>
          <button
            onClick={() => handleQuickScenario('critical')}
            className="px-2.5 py-1 rounded-xl text-xs font-bold bg-red-500/15 dark:bg-red-500/25 hover:bg-red-500/25 dark:hover:bg-red-500/40 text-red-800 dark:text-red-200 border border-red-500/30 dark:border-red-500/50 transition-all flex items-center gap-1 shadow-sm"
            title="Simulate Critical Safety Emergency"
          >
            <Siren className="w-3.5 h-3.5 animate-bounce text-red-600 dark:text-red-400" />
            <span>Critical</span>
          </button>
        </div>

        {/* Right Actions Bar */}
        <div className="flex items-center gap-2.5">
          {/* Status Badge */}
          {getStatusBadge(connectionStatus)}

          {/* Pending Alerts Counter Pill */}
          {pendingAlerts.length > 0 && (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/20 dark:bg-red-500/30 border border-red-500/40 dark:border-red-400/60 text-red-800 dark:text-red-200 text-xs font-extrabold animate-pulse-glow shadow-sm">
              <Radio className="w-4 h-4 text-red-600 dark:text-red-300 animate-spin" />
              <span>{pendingAlerts.length} ACTIVE {pendingAlerts.length === 1 ? 'ALERT' : 'ALERTS'}</span>
            </div>
          )}

          {/* Scope Specs Modal Button */}
          {onOpenScopeModal && (
            <button
              onClick={onOpenScopeModal}
              className="glass-button px-3.5 py-2 rounded-xl text-xs font-bold text-slate-800 dark:text-white hover:text-fuchsia-600 dark:hover:text-fuchsia-300 flex items-center gap-1.5 shadow-sm"
              title="View In-Scope vs Out-of-Scope Architecture"
            >
              <Sparkles className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400" />
              <span className="hidden sm:inline">System Scope</span>
            </button>
          )}

          {/* Sound Alert Toggle */}
          <button
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute Audio Alerts' : 'Mute Audio Alerts'}
            className="p-2.5 rounded-xl glass-button text-slate-800 dark:text-white hover:text-fuchsia-600 dark:hover:text-fuchsia-400 transition-all flex items-center justify-center shadow-sm"
            title={isMuted ? 'Unmute Sound Alerts' : 'Mute Sound Alerts'}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-slate-500 dark:text-fuchsia-300/50" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 animate-pulse" />
            )}
          </button>

          {/* Dark / Light Theme Toggle */}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};
