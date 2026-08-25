/**
 * Mock SignalR Hub Connection & In-Memory SQL Server State Store
 * Mirrors SQL Server database tables & ASP.NET Core SignalR hub behavior.
 */

import {
  Location,
  CrowdReadingDto,
  AlertDto,
  IncidentDto,
  RiskEventDto,
  RiskLevel,
  ConnectionStatus,
  ScenarioKind,
} from '../types/contracts';

export const initialLocations: Location[] = [
  { locationId: 1, locationName: 'Gate 1 - Main North Entrance', zoneCapacity: 100, latitude: null, longitude: null },
  { locationId: 2, locationName: 'Gate 2 - East Concourse Plaza', zoneCapacity: 100, latitude: null, longitude: null },
  { locationId: 3, locationName: 'Gate 3 - South Arena Gate', zoneCapacity: 100, latitude: null, longitude: null },
  { locationId: 4, locationName: 'Gate 4 - West Transit Terminal', zoneCapacity: 100, latitude: null, longitude: null },
];

export interface ICrowdHubConnection {
  start(): Promise<void>;
  stop(): Promise<void>;
  on(event: string, callback: (...args: unknown[]) => void): void;
  off(event: string, callback?: (...args: unknown[]) => void): void;
  invoke(methodName: string, ...args: unknown[]): Promise<unknown>;
}

export class MockHubConnection implements ICrowdHubConnection {
  private handlers: Record<string, ((...args: unknown[]) => void)[]> = {};
  private timer: number | null = null;
  private isRunning: boolean = false;
  public connectionStatus: ConnectionStatus = 'disconnected';

  // In-Memory DB Tables
  public locations: Location[] = [...initialLocations];
  public crowdReadings: CrowdReadingDto[] = [];
  public alerts: AlertDto[] = [];
  public incidents: IncidentDto[] = [];
  public riskEvents: RiskEventDto[] = [];

  private readingIdCounter = 1;
  private alertIdCounter = 1;
  private incidentIdCounter = 1;
  private riskEventIdCounter = 1;

  // Active state per location
  public locationState: Record<number, { count: number; surge: boolean; movement: boolean }> = {
    1: { count: 18, surge: false, movement: false },
    2: { count: 14, surge: false, movement: false },
    3: { count: 19, surge: false, movement: false },
    4: { count: 12, surge: false, movement: false },
  };

  // Tracks if webcam is actively driving a gate
  public isWebcamDriving: boolean = false;
  public webcamLocationId: number = 1;

  constructor() {
    this.seedInitialReadings();
  }

  private seedInitialReadings(): void {
    const now = Date.now();
    for (let pointIdx = 15; pointIdx >= 0; pointIdx--) {
      const timestamp = new Date(now - pointIdx * 3000).toISOString();

      this.locations.forEach((loc) => {
        const baseCount = this.locationState[loc.locationId].count;
        const drift = Math.floor(Math.sin(pointIdx + loc.locationId) * 3);
        const count = Math.max(0, Math.min(loc.zoneCapacity, baseCount + drift));
        const density = Number(((count / loc.zoneCapacity) * 100).toFixed(1));

        // Exact thresholds: Normal (<=20), Moderate (21-50), High (51-80), Critical (>80)
        let riskLevel: RiskLevel = 'NORMAL';
        let riskScore = Number(Math.min(25, (count / 20) * 15).toFixed(1));

        if (count > 80) {
          riskLevel = 'CRITICAL';
          riskScore = Number(Math.min(100, 85 + ((count - 80) / 20) * 15).toFixed(1));
        } else if (count > 50) {
          riskLevel = 'HIGH';
          riskScore = Number((60 + ((count - 50) / 30) * 24).toFixed(1));
        } else if (count > 20) {
          riskLevel = 'MODERATE';
          riskScore = Number((30 + ((count - 20) / 30) * 25).toFixed(1));
        }

        const reading: CrowdReadingDto = {
          readingId: this.readingIdCounter++,
          locationId: loc.locationId,
          locationName: loc.locationName,
          crowdCount: count,
          crowdDensity: density,
          surgeDetected: false,
          movementAnomaly: false,
          riskScore,
          riskLevel,
          alertStatus: 'NONE',
          timestamp,
        };
        this.crowdReadings.push(reading);

        this.riskEvents.push({
          riskEventId: this.riskEventIdCounter++,
          locationId: loc.locationId,
          densityScore: Number((riskScore * 0.4).toFixed(1)),
          surgeScore: 0,
          movementScore: 0,
          zoneCapacityScore: Number((riskScore * 0.15).toFixed(1)),
          finalRiskScore: riskScore,
          timestamp,
        });
      });
    }
  }

  public async start(): Promise<void> {
    this.isRunning = true;
    this.setConnectionStatus('connected');
    this.startTelemetryLoop();
  }

  public async stop(): Promise<void> {
    this.isRunning = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.setConnectionStatus('disconnected');
  }

  public on(event: string, callback: (...args: unknown[]) => void): void {
    if (!this.handlers[event]) {
      this.handlers[event] = [];
    }
    this.handlers[event].push(callback);
  }

  public off(event: string, callback?: (...args: unknown[]) => void): void {
    if (!this.handlers[event]) return;
    if (!callback) {
      delete this.handlers[event];
    } else {
      this.handlers[event] = this.handlers[event].filter((cb) => cb !== callback);
    }
  }

  private emit(event: string, ...args: unknown[]): void {
    const callbacks = this.handlers[event] || [];
    callbacks.forEach((cb) => cb(...args));
  }

  private setConnectionStatus(status: ConnectionStatus): void {
    this.connectionStatus = status;
    this.emit('onConnectionStatusChanged', status);
  }

  public async invoke(methodName: string, ...args: unknown[]): Promise<unknown> {
    if (methodName === 'simulateScenario') {
      const scenario = args[0] as ScenarioKind;
      const targetLocationId = (args[1] as number) || 1;
      return this.handleScenario(scenario, targetLocationId);
    }
    return null;
  }

  private startTelemetryLoop(): void {
    if (this.timer) clearInterval(this.timer);

    this.timer = window.setInterval(() => {
      if (!this.isRunning) return;

      this.locations.forEach((loc) => {
        if (this.isWebcamDriving && loc.locationId === this.webcamLocationId) {
          return;
        }

        const state = this.locationState[loc.locationId];
        if (!state.surge) {
          const delta = Math.floor((Math.random() - 0.48) * 3);
          state.count = Math.max(2, Math.min(loc.zoneCapacity, state.count + delta));
        }

        this.processReadingForLocation(loc);
      });
    }, 2500);
  }

  /**
   * Live Webcam Feed Driver
   */
  public updateLiveWebcamReading(
    targetLocationId: number,
    detectedCount: number,
    _scaleMode: 'direct' | 'venue' = 'direct'
  ): CrowdReadingDto {
    this.isWebcamDriving = true;
    this.webcamLocationId = targetLocationId;

    const loc = this.locations.find((l) => l.locationId === targetLocationId) || this.locations[0];
    const state = this.locationState[loc.locationId];

    state.count = Math.max(0, Math.min(loc.zoneCapacity, detectedCount));
    state.surge = state.count > 80;
    state.movement = state.count > 50;

    return this.processReadingForLocation(loc);
  }

  public processReadingForLocation(loc: Location): CrowdReadingDto {
    const state = this.locationState[loc.locationId];
    const density = Number(((state.count / loc.zoneCapacity) * 100).toFixed(1));

    // STRICT USER SPECIFICATION:
    // Normal: <= 20 people
    // Moderate: 21 - 50 people
    // High: 51 - 80 people
    // Critical: > 80 people
    let riskLevel: RiskLevel = 'NORMAL';
    let riskScore = 0;
    const reasons: string[] = [];

    if (state.count > 80 || density >= 85) {
      riskLevel = 'CRITICAL';
      riskScore = Number(Math.min(100, 85 + ((state.count - 80) / 20) * 15).toFixed(1));
      reasons.push('Critical crowd threshold exceeded (>80 people)');
      state.surge = true;
    } else if (state.count > 50 || density >= 60) {
      riskLevel = 'HIGH';
      riskScore = Number((60 + ((state.count - 50) / 30) * 24).toFixed(1));
      reasons.push('High density threshold exceeded (>50 people)');
    } else if (state.count > 20 || density >= 40) {
      riskLevel = 'MODERATE';
      riskScore = Number((30 + ((state.count - 20) / 30) * 25).toFixed(1));
      reasons.push('Moderate density elevation (21–50 people)');
    } else {
      riskLevel = 'NORMAL';
      riskScore = Number(Math.min(25, (state.count / 20) * 20).toFixed(1));
    }

    let alertStatus: 'NONE' | 'PENDING' | 'ACKNOWLEDGED' = 'NONE';
    const pendingAlert = this.alerts.find(
      (a) => a.locationId === loc.locationId && a.status === 'PENDING'
    );
    const ackAlert = this.alerts.find(
      (a) => a.locationId === loc.locationId && a.status === 'ACKNOWLEDGED'
    );

    if (pendingAlert) {
      alertStatus = 'PENDING';
    } else if (ackAlert) {
      alertStatus = 'ACKNOWLEDGED';
    } else if (riskLevel === 'HIGH' || riskLevel === 'CRITICAL') {
      alertStatus = 'PENDING';
    }

    const reading: CrowdReadingDto = {
      readingId: this.readingIdCounter++,
      locationId: loc.locationId,
      locationName: loc.locationName,
      crowdCount: state.count,
      crowdDensity: density,
      surgeDetected: state.surge,
      movementAnomaly: state.movement,
      riskScore,
      riskLevel,
      alertStatus,
      timestamp: new Date().toISOString(),
    };

    this.crowdReadings.push(reading);
    if (this.crowdReadings.length > 200) {
      this.crowdReadings.shift();
    }

    // Record RiskEvent according to XAI multi-factor model
    const densityScore = Number((riskScore * 0.4).toFixed(1));
    const surgeScore = state.surge ? Number((riskScore * 0.25).toFixed(1)) : 0;
    const movementScore = state.movement ? Number((riskScore * 0.20).toFixed(1)) : 0;
    const capacityScore = Number((riskScore * 0.15).toFixed(1));
    const finalRiskScore = riskScore;

    const riskEvent: RiskEventDto = {
      riskEventId: this.riskEventIdCounter++,
      locationId: loc.locationId,
      densityScore,
      surgeScore,
      movementScore,
      zoneCapacityScore: capacityScore,
      finalRiskScore,
      timestamp: reading.timestamp,
    };
    this.riskEvents.push(riskEvent);

    // Trigger Alert ONLY if HIGH or CRITICAL threshold exceeded and not already alerted
    if ((riskLevel === 'HIGH' || riskLevel === 'CRITICAL') && !pendingAlert && !ackAlert) {
      const newAlert: AlertDto = {
        alertId: this.alertIdCounter++,
        locationId: loc.locationId,
        readingId: reading.readingId,
        riskLevel,
        riskScore: finalRiskScore,
        reason: reasons.length > 0 ? reasons.join(', ') : 'Safety threshold exceeded',
        status: 'PENDING',
        createdAt: reading.timestamp,
        acknowledgedAt: null,
      };
      this.alerts.push(newAlert);
      this.emit('onNewAlert', newAlert);
    } else if (riskLevel === 'NORMAL' && pendingAlert) {
      this.alerts = this.alerts.filter((a) => a.alertId !== pendingAlert.alertId);
    }

    this.emit('onCrowdUpdate', reading);
    return reading;
  }

  public handleScenario(kind: ScenarioKind, targetLocationId: number = 1): void {
    this.isWebcamDriving = false;
    const loc = this.locations.find((l) => l.locationId === targetLocationId) || this.locations[0];
    const state = this.locationState[loc.locationId];

    if (kind === 'normal') {
      state.count = 15;
      state.surge = false;
      state.movement = false;
      this.processReadingForLocation(loc);
    } else if (kind === 'high') {
      state.count = 65;
      state.surge = false;
      state.movement = true;
      this.processReadingForLocation(loc);
    } else if (kind === 'surge') {
      state.count = 35;
      state.surge = false;
      state.movement = true;
      this.processReadingForLocation(loc);

      setTimeout(() => {
        state.count = 60;
        this.processReadingForLocation(loc);
      }, 1000);

      setTimeout(() => {
        state.count = 95;
        this.processReadingForLocation(loc);
      }, 2000);
    } else if (kind === 'critical') {
      state.count = 95;
      state.surge = true;
      state.movement = true;
      this.processReadingForLocation(loc);
    }
  }

  public acknowledgeAlert(alertId: number): AlertDto | null {
    const alert = this.alerts.find((a) => a.alertId === alertId);
    if (!alert) return null;

    alert.status = 'ACKNOWLEDGED';
    alert.acknowledgedAt = new Date().toISOString();

    const loc = this.locations.find((l) => l.locationId === alert.locationId);
    const incidentCode = `CG-${String(this.incidentIdCounter).padStart(3, '0')}`;
    const newIncident: IncidentDto = {
      incidentId: this.incidentIdCounter++,
      incidentCode,
      locationId: alert.locationId,
      locationName: loc?.locationName || `Location #${alert.locationId}`,
      alertId: alert.alertId,
      riskLevel: alert.riskLevel,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      resolvedAt: null,
    };

    this.incidents.push(newIncident);
    this.emit('onAlertAcknowledged', alert);
    this.emit('onIncidentCreated', newIncident);

    if (loc) {
      this.processReadingForLocation(loc);
    }

    return alert;
  }

  public resolveIncident(incidentId: number): IncidentDto | null {
    const incident = this.incidents.find((i) => i.incidentId === incidentId);
    if (!incident) return null;

    incident.status = 'RESOLVED';
    incident.resolvedAt = new Date().toISOString();

    if (incident.alertId) {
      const alert = this.alerts.find((a) => a.alertId === incident.alertId);
      if (alert) {
        alert.status = 'RESOLVED';
      }
    }

    const state = this.locationState[incident.locationId];
    if (state) {
      state.surge = false;
      state.movement = false;
      state.count = Math.min(state.count, 15);
    }

    const loc = this.locations.find((l) => l.locationId === incident.locationId);
    if (loc) {
      this.processReadingForLocation(loc);
    }

    this.emit('onIncidentResolved', incident);
    return incident;
  }
}

export const mockHubInstance = new MockHubConnection();
