import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import {
  Location,
  CrowdReadingDto,
  AlertDto,
  IncidentDto,
  RiskEventDto,
  ConnectionStatus,
  ScenarioKind,
} from '../types/contracts';
import { createHubConnection } from '../services/hubConnection';
import { apiClient } from '../services/api';
import { audioService } from '../services/audioService';
import { mockHubInstance } from '../services/mockHub';

interface HubContextType {
  connectionStatus: ConnectionStatus;
  locations: Location[];
  selectedLocationId: number;
  setSelectedLocationId: (id: number) => void;
  selectedLocation: Location | undefined;
  selectedReading: CrowdReadingDto | undefined;
  selectedRiskEvent: RiskEventDto | undefined;
  latestReadings: Record<number, CrowdReadingDto>;
  historyReadings: Record<number, CrowdReadingDto[]>;
  pendingAlerts: AlertDto[];
  incidents: IncidentDto[];
  latestRiskEvents: Record<number, RiskEventDto>;
  isMuted: boolean;
  toggleMute: () => void;
  acknowledgeAlert: (alertId: number) => Promise<void>;
  resolveIncident: (incidentId: number) => Promise<void>;
  simulateScenario: (kind: ScenarioKind, locationId?: number) => Promise<void>;
  updateFromWebcam: (detectedCount: number, scaleMode?: 'direct' | 'venue') => void;
}

const HubContext = createContext<HubContextType | undefined>(undefined);

export const HubProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocationId, setSelectedLocationId] = useState<number>(1);
  const [latestReadings, setLatestReadings] = useState<Record<number, CrowdReadingDto>>({});
  const [historyReadings, setHistoryReadings] = useState<Record<number, CrowdReadingDto[]>>({});
  const [pendingAlerts, setPendingAlerts] = useState<AlertDto[]>([]);
  const [incidents, setIncidents] = useState<IncidentDto[]>([]);
  const [latestRiskEvents, setLatestRiskEvents] = useState<Record<number, RiskEventDto>>({});
  const [isMuted, setIsMuted] = useState<boolean>(() => audioService.isMuted());

  const hubConnection = useMemo(() => createHubConnection(true), []);

  // Initial Load from API & Mock Store
  useEffect(() => {
    async function loadInitialData() {
      try {
        const [locs, alerts, incs] = await Promise.all([
          apiClient.getLocations(),
          apiClient.getAlerts('PENDING'),
          apiClient.getIncidents(),
        ]);
        setLocations(locs);
        setPendingAlerts(alerts);
        setIncidents(incs);

        if (locs.length > 0) {
          setSelectedLocationId(locs[0].locationId);

          const initReadings: Record<number, CrowdReadingDto> = {};
          const initHistory: Record<number, CrowdReadingDto[]> = {};
          const initRisks: Record<number, RiskEventDto> = {};

          for (const l of locs) {
            const history = mockHubInstance.crowdReadings.filter((r) => r.locationId === l.locationId);
            const latest = history[history.length - 1];
            const risk = mockHubInstance.riskEvents.filter((r) => r.locationId === l.locationId).pop();

            if (latest) {
              initReadings[l.locationId] = latest;
            }
            initHistory[l.locationId] = history.length > 0 ? history : (latest ? [latest] : []);
            if (risk) {
              initRisks[l.locationId] = risk;
            }
          }

          setLatestReadings(initReadings);
          setHistoryReadings(initHistory);
          setLatestRiskEvents(initRisks);
        }
      } catch (err) {
        console.error('Failed to load initial data:', err);
      }
    }
    loadInitialData();
  }, []);

  // SignalR Subscriptions
  useEffect(() => {
    const handleConnectionStatus = (status: unknown) => {
      setConnectionStatus(status as ConnectionStatus);
    };

    const handleCrowdUpdate = (data: unknown) => {
      const reading = data as CrowdReadingDto;
      setLatestReadings((prev) => ({ ...prev, [reading.locationId]: reading }));
      setHistoryReadings((prev) => {
        const current = prev[reading.locationId] || [];
        const next = [...current, reading];
        if (next.length > 30) next.shift();
        return { ...prev, [reading.locationId]: next };
      });

      // Sound notification based on risk level
      if (reading.riskLevel === 'CRITICAL' || reading.riskLevel === 'HIGH') {
        audioService.playAlert(reading.riskLevel);
      }

      // Refresh risk event
      apiClient.getLatestRiskEvent(reading.locationId).then((re) => {
        if (re) {
          setLatestRiskEvents((prev) => ({ ...prev, [reading.locationId]: re }));
        }
      });
    };

    const handleNewAlert = (data: unknown) => {
      const alert = data as AlertDto;
      setPendingAlerts((prev) => {
        if (prev.some((a) => a.alertId === alert.alertId)) return prev;
        return [alert, ...prev];
      });
      audioService.playAlert(alert.riskLevel, true);
    };

    const handleAlertAcknowledged = (data: unknown) => {
      const alert = data as AlertDto;
      setPendingAlerts((prev) => prev.filter((a) => a.alertId !== alert.alertId));
    };

    const handleIncidentCreated = (data: unknown) => {
      const incident = data as IncidentDto;
      setIncidents((prev) => {
        if (prev.some((i) => i.incidentId === incident.incidentId)) return prev;
        return [incident, ...prev];
      });
    };

    const handleIncidentResolved = (data: unknown) => {
      const resolved = data as IncidentDto;
      setIncidents((prev) =>
        prev.map((i) => (i.incidentId === resolved.incidentId ? resolved : i))
      );
    };

    hubConnection.on('onConnectionStatusChanged', handleConnectionStatus);
    hubConnection.on('onCrowdUpdate', handleCrowdUpdate);
    hubConnection.on('onNewAlert', handleNewAlert);
    hubConnection.on('onAlertAcknowledged', handleAlertAcknowledged);
    hubConnection.on('onIncidentCreated', handleIncidentCreated);
    hubConnection.on('onIncidentResolved', handleIncidentResolved);

    hubConnection.start();

    return () => {
      hubConnection.off('onConnectionStatusChanged', handleConnectionStatus);
      hubConnection.off('onCrowdUpdate', handleCrowdUpdate);
      hubConnection.off('onNewAlert', handleNewAlert);
      hubConnection.off('onAlertAcknowledged', handleAlertAcknowledged);
      hubConnection.off('onIncidentCreated', handleIncidentCreated);
      hubConnection.off('onIncidentResolved', handleIncidentResolved);
      hubConnection.stop();
    };
  }, [hubConnection]);

  const toggleMute = useCallback(() => {
    const nextState = audioService.toggleMute();
    setIsMuted(nextState);
  }, []);

  const acknowledgeAlert = useCallback(async (alertId: number) => {
    try {
      await apiClient.acknowledgeAlert(alertId);
      setPendingAlerts((prev) => prev.filter((a) => a.alertId !== alertId));
      const incs = await apiClient.getIncidents();
      setIncidents(incs);
    } catch (err) {
      console.error('Failed to acknowledge alert:', err);
    }
  }, []);

  const resolveIncident = useCallback(async (incidentId: number) => {
    try {
      await apiClient.resolveIncident(incidentId);
      const incs = await apiClient.getIncidents();
      setIncidents(incs);
    } catch (err) {
      console.error('Failed to resolve incident:', err);
    }
  }, []);

  const simulateScenario = useCallback(
    async (kind: ScenarioKind, locationId?: number) => {
      const locId = locationId ?? selectedLocationId;
      await hubConnection.invoke('simulateScenario', kind, locId);
    },
    [hubConnection, selectedLocationId]
  );

  const updateFromWebcam = useCallback(
    (detectedCount: number, scaleMode: 'direct' | 'venue' = 'venue') => {
      mockHubInstance.updateLiveWebcamReading(selectedLocationId, detectedCount, scaleMode);
    },
    [selectedLocationId]
  );

  const selectedLocation = useMemo(
    () => locations.find((l) => l.locationId === selectedLocationId),
    [locations, selectedLocationId]
  );

  const selectedReading = useMemo(
    () => latestReadings[selectedLocationId],
    [latestReadings, selectedLocationId]
  );

  const selectedRiskEvent = useMemo(
    () => latestRiskEvents[selectedLocationId],
    [latestRiskEvents, selectedLocationId]
  );

  return (
    <HubContext.Provider
      value={{
        connectionStatus,
        locations,
        selectedLocationId,
        setSelectedLocationId,
        selectedLocation,
        selectedReading,
        selectedRiskEvent,
        latestReadings,
        historyReadings,
        pendingAlerts,
        incidents,
        latestRiskEvents,
        isMuted,
        toggleMute,
        acknowledgeAlert,
        resolveIncident,
        simulateScenario,
        updateFromWebcam,
      }}
    >
      {children}
    </HubContext.Provider>
  );
};

export function useHub(): HubContextType {
  const context = useContext(HubContext);
  if (!context) {
    throw new Error('useHub must be used within a HubProvider');
  }
  return context;
}
