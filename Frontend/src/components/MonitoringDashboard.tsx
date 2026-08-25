import React, { useState } from 'react';
import { TopBar } from './TopBar';
import { LocationSelector } from './LocationSelector';
import { VideoFeed } from './VideoFeed';
import { CrowdStatusPanel } from './CrowdStatusPanel';
import { TrendChart } from './TrendChart';
import { LocationsList } from './LocationsList';
import { ActiveAlerts } from './ActiveAlerts';
import { GateMap } from './GateMap';
import { RiskExplainer } from './RiskExplainer';
import { IncidentLog } from './IncidentLog';
import { Heatmap } from './Heatmap';
import { SchemaInspector } from './SchemaInspector';
import { ScenarioControls } from './ScenarioControls';
import { ScopeSection } from './ScopeSection';
import { Eye, TrendingUp, Map, Bell, Database } from 'lucide-react';

export const MonitoringDashboard: React.FC = () => {
  const [isScopeModalOpen, setIsScopeModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'camera' | 'analytics' | 'map' | 'alerts' | 'schema'>('all');

  return (
    <div className="min-h-screen flex flex-col selection:bg-fuchsia-500 selection:text-white transition-colors duration-200">
      {/* Top Bar */}
      <TopBar onOpenScopeModal={() => setIsScopeModalOpen(true)} />

      {/* Main Command Center Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header Actions Bar: Location Selector & Quick Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-fuchsia-500/20">
          <div className="flex items-center gap-3">
            <LocationSelector />
          </div>

          {/* Quick Section View Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-fuchsia-100/90 dark:bg-magenta-950/80 p-1.5 rounded-2xl border border-fuchsia-200 dark:border-fuchsia-500/30 text-xs shadow-inner">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                activeTab === 'all'
                  ? 'bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/40'
                  : 'text-fuchsia-900 dark:text-fuchsia-200/80 hover:text-fuchsia-950 dark:hover:text-white'
              }`}
            >
              All Sections
            </button>
            <button
              onClick={() => setActiveTab('camera')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'camera'
                  ? 'bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/40'
                  : 'text-fuchsia-900 dark:text-fuchsia-200/80 hover:text-fuchsia-950 dark:hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Camera & Telemetry</span>
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'analytics'
                  ? 'bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/40'
                  : 'text-fuchsia-900 dark:text-fuchsia-200/80 hover:text-fuchsia-950 dark:hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Trends</span>
            </button>
            <button
              onClick={() => setActiveTab('map')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'map'
                  ? 'bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/40'
                  : 'text-fuchsia-900 dark:text-fuchsia-200/80 hover:text-fuchsia-950 dark:hover:text-white'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>Map & Heatmap</span>
            </button>
            <button
              onClick={() => setActiveTab('alerts')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'alerts'
                  ? 'bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/40'
                  : 'text-fuchsia-900 dark:text-fuchsia-200/80 hover:text-fuchsia-950 dark:hover:text-white'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Alerts & Log</span>
            </button>
            <button
              onClick={() => setActiveTab('schema')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'schema'
                  ? 'bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/40'
                  : 'text-fuchsia-900 dark:text-fuchsia-200/80 hover:text-fuchsia-950 dark:hover:text-white'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>XAI & Schema</span>
            </button>
          </div>
        </div>

        {/* Demo Scenarios Bar */}
        <div>
          <ScenarioControls />
        </div>

        {/* Row 1: Two-Column — Live Video Feed with YOLO Overlay | Crowd Status Panel */}
        {(activeTab === 'all' || activeTab === 'camera') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <VideoFeed />
            </div>
            <div className="lg:col-span-5">
              <CrowdStatusPanel />
            </div>
          </div>
        )}

        {/* Row 2: Full-Width — Crowd Density & Movement Trend Graph (Recharts) */}
        {(activeTab === 'all' || activeTab === 'analytics' || activeTab === 'camera') && (
          <div>
            <TrendChart />
          </div>
        )}

        {/* Row 3: Two-Column — Locations List (All Gates) | Active Safety Alerts */}
        {(activeTab === 'all' || activeTab === 'alerts' || activeTab === 'camera') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6">
              <LocationsList />
            </div>
            <div className="lg:col-span-6">
              <ActiveAlerts />
            </div>
          </div>
        )}

        {/* Row 4: Spatial Gate Map & Explainable Risk Calculation */}
        {(activeTab === 'all' || activeTab === 'map' || activeTab === 'schema') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6">
              <GateMap />
            </div>
            <div className="lg:col-span-6">
              <RiskExplainer />
            </div>
          </div>
        )}

        {/* Row 5: Crowd Density Heatmap Across All Zones */}
        {(activeTab === 'all' || activeTab === 'map') && (
          <div>
            <Heatmap />
          </div>
        )}

        {/* Row 6: Public Safety Incident Log */}
        {(activeTab === 'all' || activeTab === 'alerts') && (
          <div>
            <IncidentLog />
          </div>
        )}

        {/* Row 7: Mandatory CrowdReading Schema Inspector */}
        {(activeTab === 'all' || activeTab === 'schema') && (
          <div>
            <SchemaInspector />
          </div>
        )}

        {/* Row 8: In-Scope vs Out-of-Scope Section */}
        {activeTab === 'all' && (
          <div>
            <ScopeSection />
          </div>
        )}
      </main>

      {/* Optional Scope Modal */}
      {isScopeModalOpen && (
        <ScopeSection isModal={true} onClose={() => setIsScopeModalOpen(false)} />
      )}

      {/* Footer */}
      <footer className="w-full glass-panel border-t border-fuchsia-500/20 py-4 px-6 text-center text-xs text-fuchsia-900 dark:text-fuchsia-300/70 font-medium">
        <p>CROWDGUARD AI · Real-Time Public Safety & Crowd Surge Prevention System · Problem Code: RIH-PS-015</p>
      </footer>
    </div>
  );
};
