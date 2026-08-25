import React from 'react';
import { ShieldAlert, Activity, ArrowRight, Video, Cpu, Server, Lock } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface StartScreenProps {
  onStartMonitoring: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStartMonitoring }) => {
  return (
    <div className="relative min-h-screen w-full bg-[#faf5ff] dark:bg-[#130219] text-slate-900 dark:text-white overflow-hidden flex flex-col items-center justify-center p-4 sm:p-6 select-none transition-colors duration-300">
      {/* Dynamic Ambient Magenta & Fuchsia Background Blobs */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-fuchsia-500/15 dark:bg-fuchsia-600/25 rounded-full blur-[140px] pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-pink-500/15 dark:bg-pink-600/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/3 w-[380px] h-[380px] bg-purple-500/15 dark:bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      {/* High-Tech Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#a21caf15_1px,transparent_1px),linear-gradient(to_bottom,#a21caf15_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Top Utility Bar */}
      <div className="absolute top-6 right-6 z-20 flex items-center gap-3">
        <ThemeToggle />
      </div>

      {/* Central Hero Card */}
      <div className="relative z-10 w-full max-w-2xl bg-white/90 dark:bg-[#1e0427]/95 backdrop-blur-2xl rounded-3xl p-8 sm:p-12 text-center shadow-2xl border-2 border-fuchsia-300/80 dark:border-fuchsia-500/50 transition-colors duration-300">
        {/* System Ready Pill & Problem Code */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/30 dark:border-emerald-400/50 text-emerald-700 dark:text-emerald-300 text-xs font-black uppercase tracking-wider shadow-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 dark:bg-emerald-400"></span>
            </span>
            SYSTEM READY
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-fuchsia-500/15 dark:bg-fuchsia-500/20 border border-fuchsia-500/30 dark:border-fuchsia-400/40 text-fuchsia-700 dark:text-fuchsia-300 text-xs font-bold tracking-wide shadow-sm">
            <span>RIH-PS-015</span>
            <span className="text-fuchsia-400">|</span>
            <span>Theme: Disaster Management</span>
          </div>
        </div>

        {/* Brand Icon Shield */}
        <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-fuchsia-500 via-pink-600 to-purple-600 p-1 shadow-neon-magenta border border-white/30">
          <div className="flex h-full w-full items-center justify-center rounded-[20px] bg-[#140219]/90 backdrop-blur-sm">
            <ShieldAlert className="h-12 w-12 text-fuchsia-400 animate-pulse-glow" />
          </div>
        </div>

        {/* Title & Tagline */}
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-3">
          CROWD<span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-600 via-pink-500 to-purple-600 dark:from-fuchsia-400 dark:via-pink-300 dark:to-purple-300">GUARD</span> AI
        </h1>
        <p className="text-base sm:text-lg text-fuchsia-900 dark:text-fuchsia-200/90 max-w-lg mx-auto font-medium leading-relaxed mb-8">
          AI-Based Crowd & Public Safety Management System
        </p>

        {/* Quick Capabilities Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10 text-left">
          <div className="bg-fuchsia-50/90 dark:bg-[#130219]/90 rounded-2xl p-3.5 border border-fuchsia-200 dark:border-fuchsia-500/30 shadow-sm">
            <div className="flex items-center gap-2 text-blue-600 dark:text-cyan-400 text-xs font-bold mb-1">
              <Video className="w-4 h-4" />
              <span>Vision AI</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-fuchsia-200/90 font-medium">YOLO Detection</p>
          </div>

          <div className="bg-fuchsia-50/90 dark:bg-[#130219]/90 rounded-2xl p-3.5 border border-fuchsia-200 dark:border-fuchsia-500/30 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-bold mb-1">
              <Activity className="w-4 h-4" />
              <span>Telemetry</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-fuchsia-200/90 font-medium">Live SignalR</p>
          </div>

          <div className="bg-fuchsia-50/90 dark:bg-[#130219]/90 rounded-2xl p-3.5 border border-fuchsia-200 dark:border-fuchsia-500/30 shadow-sm">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-bold mb-1">
              <Cpu className="w-4 h-4" />
              <span>Explainable</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-fuchsia-200/90 font-medium">Multi-Factor Risk</p>
          </div>

          <div className="bg-fuchsia-50/90 dark:bg-[#130219]/90 rounded-2xl p-3.5 border border-fuchsia-200 dark:border-fuchsia-500/30 shadow-sm">
            <div className="flex items-center gap-2 text-fuchsia-600 dark:text-pink-400 text-xs font-bold mb-1">
              <Server className="w-4 h-4" />
              <span>Lifecycle</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-fuchsia-200/90 font-medium">Human-In-Loop</p>
          </div>
        </div>

        {/* Primary Action Button */}
        <div className="space-y-4">
          <button
            onClick={onStartMonitoring}
            className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-purple-600 hover:from-fuchsia-500 hover:to-pink-500 text-white font-extrabold text-base shadow-xl shadow-fuchsia-500/40 hover:shadow-fuchsia-500/60 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 border border-white/25"
          >
            <span>START MONITORING</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-600 dark:text-fuchsia-300 font-medium">
            <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Public Safety Mode · Direct Dashboard Access (Zero Login Required)</span>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <footer className="relative z-10 mt-8 text-center text-xs text-fuchsia-800 dark:text-fuchsia-300/70 font-medium">
        <p>CROWDGUARD AI · Disaster Management & Public Safety Surveillance Engine</p>
      </footer>
    </div>
  );
};
