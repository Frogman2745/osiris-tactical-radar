export interface ActiveWildfire {
  id: string;
  name: string;
  county: string;
  acres: number;
  containmentPct: number;
  lat: number;
  lng: number;
  fuelModel: string;
  spreadRateChPerHour: number;
  flameLengthFt: string;
  fireRadiativePowerMW: number;
  reportedTime: string;
  lastUpdatedTime: string;
  discoveredDate: string;
  status: 'Active Burn' | 'Rapid Spread' | 'Holding' | 'Initial Attack' | 'Mop Up';
  threatLevel: 'CRITICAL' | 'EXTREME' | 'HIGH' | 'MODERATE';
  assignedAirframes: string[];
  assignedGroundCrews: number;
  weather: {
    tempF: number;
    windMph: number;
    windDir: string;
    rhPct: number;
  };
}

export interface IncidentResource {
  id: string;
  callsign: string;
  name: string;
  model: string;
  category: 'air_tanker' | 'helicopter' | 'recon_lead' | 'ground_strike_team';
  status: 'In Flight' | 'Retardant Drop' | 'Initial Attack' | 'En Route' | 'Reloading' | 'Standby';
  currentBase: string;
  assignedIncident: string;
  lat: number;
  lng: number;
  heading: number;
  altitudeFt: number;
  speedKnots: number;
  fuelPct: number;
  retardantGallons: number;
  capacityGallons: number;
  lastPingTime: string;
  etaMinutesToTarget?: number;
  crewSummary?: string;
  missionSummary: string;
}

export interface RealtimeDispatchEvent {
  id: string;
  timestampUtc: string;
  timestampLocal: string;
  timeAgoSec: number;
  priority: 'FLASH' | 'PRIORITY' | 'DROP ACTIVE' | 'SURGE RELOAD' | 'ROUTINE';
  callsign: string;
  assetName: string;
  category: 'air_tanker' | 'helicopter' | 'wildfire' | 'recon_lead' | 'air_base' | 'ground_strike_team';
  incidentName: string;
  incidentId: string;
  actionText: string;
  lat?: number;
  lng?: number;
  telemetrySnippet?: {
    altitude?: string;
    speed?: string;
    heading?: string;
    payload?: string;
    frequency?: string;
  };
}

export interface LiveSituationalState {
  wildfires: ActiveWildfire[];
  resources: IncidentResource[];
  recentDispatches: RealtimeDispatchEvent[];
  serverTimeUtc: string;
  serverTimeLocal: string;
  lastHeartbeat: number;
}

export interface CalFireBaseStatusMarker {
  id: string;
  code: string;
  name: string;
  facilityType: 'Airtanker Base' | 'Helitack Base' | 'VLAT Hub';
  unitCode: string;
  unitName: string;
  location: string;
  county: string;
  lat: number;
  lng: number;
  elevationFt: number;
  runwayFt?: number;
  status: 'Operational' | 'Active Reload' | 'Surge Alert' | 'Standby';
  preparednessLevel: 'PL-1' | 'PL-2' | 'PL-3' | 'PL-4' | 'PL-5';
  loadingPitsTotal: number;
  loadingPitsOccupied: number;
  retardantStorageGal: number;
  currentMixGal: number;
  pumpingRateGpm: number;
  fuelCapacityGal: number;
  currentFuelGal: number;
  assignedFleet: string[];
  activeSortiesToday: number;
  turnaroundAvgMin: number;
  weather: {
    tempF: number;
    windKts: number;
    windDir: string;
    rhPct: number;
  };
  radioFrequency: string;
  lastUpdatedTime: string;
}

export interface CalFireHUUUnitData {
  unitCode: 'HUU';
  unitName: string;
  hqLocation: 'Fortuna, CA';
  hqCounty: 'Humboldt County';
  hqCoordinates: { lat: number; lng: number };
  emergencyCommandCenterPhone: string;
  region: 'North Ops';
  commandChief: string;
  readinessLevel: 'PL-1' | 'PL-2' | 'PL-3' | 'PL-4' | 'PL-5';
  operationalStatus: 'Operational' | 'Active Initial Attack' | 'High Readiness';
  jurisdictionAcres: number;
  activeFiresCount: number;
  activeIncidents: string[];
  totalSortiesToday: number;
  bases: {
    rohnervilleAirBase: CalFireBaseStatusMarker;
    kneelandHelitackBase: CalFireBaseStatusMarker;
  };
  assignedAircraft: string[];
}
