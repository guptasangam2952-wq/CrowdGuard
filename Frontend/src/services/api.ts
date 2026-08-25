/**
 * Typed REST API Client
 * Interacts with backend controllers or in-memory MockHubConnection.
 */

import { Location, AlertDto, IncidentDto, RiskEventDto } from '../types/contracts';
import { mockHubInstance } from './mockHub';

export class ApiClient {
  public async getLocations(): Promise<Location[]> {
    return mockHubInstance.locations;
  }

  public async getAlerts(statusFilter?: 'PENDING' | 'ACKNOWLEDGED' | 'RESOLVED'): Promise<AlertDto[]> {
    if (statusFilter) {
      return mockHubInstance.alerts.filter((a) => a.status === statusFilter);
    }
    return mockHubInstance.alerts;
  }

  public async acknowledgeAlert(alertId: number): Promise<AlertDto> {
    const alert = mockHubInstance.acknowledgeAlert(alertId);
    if (!alert) throw new Error(`Alert with id ${alertId} not found`);
    return alert;
  }

  public async getIncidents(): Promise<IncidentDto[]> {
    return mockHubInstance.incidents;
  }

  public async resolveIncident(incidentId: number): Promise<IncidentDto> {
    const incident = mockHubInstance.resolveIncident(incidentId);
    if (!incident) throw new Error(`Incident with id ${incidentId} not found`);
    return incident;
  }

  public async getLatestRiskEvent(locationId: number): Promise<RiskEventDto | null> {
    const events = mockHubInstance.riskEvents.filter((r) => r.locationId === locationId);
    return events.length > 0 ? events[events.length - 1] : null;
  }
}

export const apiClient = new ApiClient();
