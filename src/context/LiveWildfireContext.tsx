import React, { createContext, useContext, useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { ActiveWildfire, IncidentResource, RealtimeDispatchEvent, CalFireBaseStatusMarker, CalFireHUUUnitData } from '../types/wildfire';
import { INITIAL_ACTIVE_WILDFIRES, INITIAL_INCIDENT_RESOURCES, INITIAL_REALTIME_DISPATCHES, INITIAL_CALFIRE_HUU_UNIT } from '../data/wildfireData';
import { CALFIRE_AND_MILITARY_BASES, AirbaseResource } from '../data/calfireAirbases';
import { realtimeSocket } from '../services/socket';

export interface LiveWildfireContextType {
  wildfires: ActiveWildfire[];
  resources: IncidentResource[];
  dispatches: RealtimeDispatchEvent[];
  airBases: AirbaseResource[];
  huuUnit: CalFireHUUUnitData;
  selectedBaseId: string | null;
  setSelectedBaseId: (id: string | null) => void;
  updateAirbaseStatus: (baseId: string, status: AirbaseResource['status']) => void;
  triggerBaseDispatch: (baseCode: string, customMessage?: string) => void;
  liveTimeUtc: string;
  liveTimeLocal: string;
  liveDate: string;
  totalAcres: number;
  averageContainment: number;
  activeAirframesCount: number;
  selectedWildfireId: string | null;
  selectedResourceId: string | null;
  setSelectedWildfireId: (id: string | null) => void;
  setSelectedResourceId: (id: string | null) => void;
  isLiveDrawerOpen: boolean;
  setIsLiveDrawerOpen: (open: boolean) => void;
  isLiveFeedPaused: boolean;
  setIsLiveFeedPaused: (paused: boolean) => void;
  triggerManualDispatch: (customAction?: string) => void;
  simulateNewIncident: () => void;
}

const LiveWildfireContext = createContext<LiveWildfireContextType | undefined>(undefined);

export const LiveWildfireProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [wildfires, setWildfires] = useState<ActiveWildfire[]>(INITIAL_ACTIVE_WILDFIRES);
  const [resources, setResources] = useState<IncidentResource[]>(INITIAL_INCIDENT_RESOURCES);
  const [dispatches, setDispatches] = useState<RealtimeDispatchEvent[]>(INITIAL_REALTIME_DISPATCHES);
  const [airBases, setAirBases] = useState<AirbaseResource[]>(CALFIRE_AND_MILITARY_BASES);
  const [huuUnit, setHuuUnit] = useState<CalFireHUUUnitData>(INITIAL_CALFIRE_HUU_UNIT);
  const [selectedBaseId, setSelectedBaseId] = useState<string | null>(null);
  const [selectedWildfireId, setSelectedWildfireId] = useState<string | null>(null);
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);
  const [isLiveDrawerOpen, setIsLiveDrawerOpen] = useState<boolean>(false);
  const [isLiveFeedPaused, setIsLiveFeedPaused] = useState<boolean>(false);

  // Live ticking clocks (Zulu UTC + Local PDT/PST)
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const clockInterval = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(clockInterval);
  }, []);

  const liveTimeUtc = useMemo(() => {
    return now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
  }, [now]);

  const liveTimeLocal = useMemo(() => {
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' ' + (
      Intl.DateTimeFormat().resolvedOptions().timeZone.includes('Los_Angeles') || 
      Intl.DateTimeFormat().resolvedOptions().timeZone.includes('Pacific') ? 'PDT' : 'LOCAL'
    );
  }, [now]);

  const liveDate = useMemo(() => {
    return now.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }, [now]);

  // Aggregated totals
  const totalAcres = useMemo(() => {
    return wildfires.reduce((sum, f) => sum + f.acres, 0);
  }, [wildfires]);

  const averageContainment = useMemo(() => {
    if (wildfires.length === 0) return 0;
    return Math.round(wildfires.reduce((sum, f) => sum + f.containmentPct, 0) / wildfires.length);
  }, [wildfires]);

  const activeAirframesCount = useMemo(() => {
    return resources.filter(r => r.category !== 'ground_strike_team' && r.status !== 'Standby').length;
  }, [resources]);

  // Periodic Telemetry Position Ticks & Dynamic Dispatch Stream
  useEffect(() => {
    const telemetryInterval = setInterval(() => {
      if (isLiveFeedPaused) return;

      const currentTime = new Date();
      const localTimeString = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const isoString = currentTime.toISOString();

      // Slightly drift active aircraft coordinates along their headings to simulate real-time flight vectors
      setResources((prevResources) => {
        return prevResources.map((res) => {
          if (res.status === 'In Flight' || res.status === 'En Route' || res.status === 'Retardant Drop') {
            const rad = (res.heading * Math.PI) / 180;
            // Small incremental delta ~0.001 - 0.002 degrees
            const speedFactor = (res.speedKnots || 200) / 200;
            const deltaLat = Math.cos(rad) * 0.0006 * speedFactor;
            const deltaLng = Math.sin(rad) * 0.0006 * speedFactor;

            return {
              ...res,
              lat: Number((res.lat + deltaLat).toFixed(4)),
              lng: Number((res.lng + deltaLng).toFixed(4)),
              lastPingTime: isoString,
              fuelPct: Math.max(15, Number((res.fuelPct - 0.08).toFixed(1))),
            };
          }
          return {
            ...res,
            lastPingTime: isoString,
          };
        });
      });

      // Update wildfire lastUpdatedTime periodically
      setWildfires((prevFires) => {
        return prevFires.map((fire) => ({
          ...fire,
          lastUpdatedTime: isoString,
        }));
      });
    }, 3000);

    return () => clearInterval(telemetryInterval);
  }, [isLiveFeedPaused]);

  // Periodic dynamic dispatch generator (every 14s)
  useEffect(() => {
    const dispatchInterval = setInterval(() => {
      if (isLiveFeedPaused) return;

      const randomResource = resources[Math.floor(Math.random() * resources.length)];
      const randomFire = wildfires[Math.floor(Math.random() * wildfires.length)];
      const currentTime = new Date();
      const localTimeString = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const isoString = currentTime.toISOString();

      const actions = [
        `Completed drop run over flank 2 of ${randomFire.name}; retardant barrier holding firmly`,
        `Direct snorkel intake cycle confirmed at staging reservoir; turnaround clock 6.8 min`,
        `Air Tactical Group Supervisor issued drop clearance at altitude ${(randomResource.altitudeFt || 4000).toLocaleString()} ft`,
        `Thermal FIRMS satellite hotspot verified; ground crew confirmed suppression progress`,
        `Tanker base pit quick-turn completed; taxied to active runway with full slurry payload`,
        `Radar beacon ping received on 124.625 MHz; flight path aligned with ridge containment contour`,
        `CAL FIRE HUU: Tanker 96 completed 1,200 gal Phos-Chek reload at Rohnerville Air Base (FOT); taxiing to runway 11`,
        `CAL FIRE HUU: Copter 102 Firehawk deployed Kneeland Helitack Crew 9102 via hover rappel on Humboldt timber flank`,
        `CAL FIRE HUU Fortuna HQ: ECC Command dispatched strike team to Six Rivers perimeter; marine fog layer monitoring active`,
        `CAL FIRE HUU: Air Attack 120 (OV-10A) airborne out of Rohnerville Air Base establishing orbit over Humboldt perimeter`,
      ];
      const selectedAction = actions[Math.floor(Math.random() * actions.length)];

      const priorities: RealtimeDispatchEvent['priority'][] = ['DROP ACTIVE', 'FLASH', 'PRIORITY', 'ROUTINE', 'SURGE RELOAD'];
      const chosenPriority = priorities[Math.floor(Math.random() * priorities.length)];

      const newDispatch: RealtimeDispatchEvent = {
        id: `disp-${Date.now()}`,
        timestampUtc: isoString,
        timestampLocal: localTimeString,
        timeAgoSec: 0,
        priority: chosenPriority,
        callsign: randomResource.callsign,
        assetName: randomResource.name,
        category: randomResource.category,
        incidentName: randomFire.name,
        incidentId: randomFire.id,
        actionText: `${selectedAction} (${randomResource.lat.toFixed(2)}°N, ${randomResource.lng.toFixed(2)}°W)`,
        lat: randomResource.lat,
        lng: randomResource.lng,
        telemetrySnippet: {
          altitude: `${(randomResource.altitudeFt || 4500).toLocaleString()}' MSL`,
          speed: `${randomResource.speedKnots || 210} kts`,
          heading: `${randomResource.heading}°`,
          payload: `${(randomResource.retardantGallons || 1200).toLocaleString()} gal`,
          frequency: '124.625 MHz',
        },
      };

      setDispatches((prev) => [newDispatch, ...prev.slice(0, 39)]);
    }, 12000);

    return () => clearInterval(dispatchInterval);
  }, [isLiveFeedPaused, resources, wildfires]);

  // Listen to WebSocket broadcasts from backend
  useEffect(() => {
    const unsubSocket = realtimeSocket.on('wildfire:telemetry', (data: any) => {
      if (data?.wildfires && Array.isArray(data.wildfires)) {
        setWildfires(data.wildfires);
      }
      if (data?.resources && Array.isArray(data.resources)) {
        setResources(data.resources);
      }
      if (data?.latestDispatch) {
        setDispatches((prev) => [data.latestDispatch, ...prev.slice(0, 39)]);
      }
    });

    const unsubNewIncident = realtimeSocket.on('wildfire:incident_added', (newIncident: any) => {
      if (newIncident && newIncident.id) {
        setWildfires((prev) => {
          if (prev.some((f) => f.id === newIncident.id)) return prev;
          return [newIncident, ...prev];
        });
      }
    });

    return () => {
      unsubSocket();
      unsubNewIncident();
    };
  }, []);

  const simulateNewIncident = useCallback(() => {
    const INCIDENT_TEMPLATES = [
      { name: 'Klamath Ridge Fire', county: 'Siskiyou County', lat: 41.65, lng: -122.95, acres: 2150, threatLevel: 'CRITICAL' as const, fuelModel: 'Dense Mixed Conifer (TL8)' },
      { name: 'Sanhedrin Flank Fire', county: 'Mendocino County', lat: 39.55, lng: -123.15, acres: 1340, threatLevel: 'HIGH' as const, fuelModel: 'High Chaparral (SH7)' },
      { name: 'Cuyamaca Crest Fire', county: 'San Diego County', lat: 32.98, lng: -116.58, acres: 1620, threatLevel: 'EXTREME' as const, fuelModel: 'Chaparral / Dense Brush' },
      { name: 'Stanislaus Canyon Fire', county: 'Tuolumne County', lat: 38.08, lng: -119.98, acres: 2450, threatLevel: 'CRITICAL' as const, fuelModel: 'Heavy Timber & Deadfall' },
      { name: 'Tejon Pass Incident', county: 'Kern County', lat: 34.88, lng: -118.88, acres: 1180, threatLevel: 'HIGH' as const, fuelModel: 'Dry Fine Grass & Shrub' },
      { name: 'Ventura Coastal Fire', county: 'Ventura County', lat: 34.42, lng: -119.18, acres: 1890, threatLevel: 'EXTREME' as const, fuelModel: 'Coastal Sage & Chaparral' },
    ];

    const available = INCIDENT_TEMPLATES.filter(p => !wildfires.some(f => f.name.includes(p.name)));
    const template = available.length > 0 ? available[0] : INCIDENT_TEMPLATES[Math.floor(Math.random() * INCIDENT_TEMPLATES.length)];
    const uniqueId = `fire-live-${Date.now()}`;
    const isoString = new Date().toISOString();
    const localTimeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const newFire: ActiveWildfire = {
      id: uniqueId,
      name: `${template.name} #${Math.floor(Math.random() * 89 + 10)}`,
      county: template.county,
      acres: template.acres + Math.floor(Math.random() * 200),
      containmentPct: 5,
      lat: Number((template.lat + (Math.random() * 0.08 - 0.04)).toFixed(4)),
      lng: Number((template.lng + (Math.random() * 0.08 - 0.04)).toFixed(4)),
      fuelModel: template.fuelModel,
      spreadRateChPerHour: 24 + Math.floor(Math.random() * 12),
      flameLengthFt: '14-25 ft',
      fireRadiativePowerMW: 140 + Math.floor(Math.random() * 70),
      reportedTime: isoString,
      lastUpdatedTime: isoString,
      discoveredDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: 'Initial Attack',
      threatLevel: template.threatLevel,
      assignedAirframes: ['Tanker 910', 'Lead 51', 'Copter 538'],
      assignedGroundCrews: 14,
      weather: {
        tempF: 88,
        windMph: 22,
        windDir: 'NNE',
        rhPct: 11,
      },
    };

    // Broadcast through WebSocket to server and peers
    realtimeSocket.send('wildfire:new_incident', { incident: newFire });

    // Optimistically prepend to active wildfires list
    setWildfires(prev => [newFire, ...prev]);

    // Push new real-time dispatch entry
    const newDispatch: RealtimeDispatchEvent = {
      id: `disp-ws-${Date.now()}`,
      timestampUtc: isoString,
      timestampLocal: localTimeString,
      timeAgoSec: 0,
      priority: 'FLASH',
      callsign: 'ECC-COMMAND',
      assetName: 'Incident Command Post',
      category: 'wildfire',
      incidentName: newFire.name,
      incidentId: newFire.id,
      actionText: `WEBSOCKET DISPATCH: Initial attack priority declaration on ${newFire.name} in ${newFire.county}. Air defense scrambled.`,
      lat: newFire.lat,
      lng: newFire.lng,
      telemetrySnippet: {
        frequency: '122.925 MHz',
        payload: 'Level 1 Response Initial Attack',
      },
    };
    setDispatches(prev => [newDispatch, ...prev.slice(0, 39)]);
  }, [wildfires]);

  const triggerManualDispatch = useCallback((customAction?: string) => {
    const randomResource = resources[0] || INITIAL_INCIDENT_RESOURCES[0];
    const randomFire = wildfires[0] || INITIAL_ACTIVE_WILDFIRES[0];
    const currentTime = new Date();
    const localTimeString = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const isoString = currentTime.toISOString();

    const newDispatch: RealtimeDispatchEvent = {
      id: `disp-manual-${Date.now()}`,
      timestampUtc: isoString,
      timestampLocal: localTimeString,
      timeAgoSec: 0,
      priority: 'FLASH',
      callsign: randomResource.callsign,
      assetName: randomResource.name,
      category: randomResource.category,
      incidentName: randomFire.name,
      incidentId: randomFire.id,
      actionText: customAction || `Priority tactical scramble: ${randomResource.callsign} dispatched to ${randomFire.name} perimeter`,
      lat: randomResource.lat,
      lng: randomResource.lng,
      telemetrySnippet: {
        altitude: `${(randomResource.altitudeFt || 4500).toLocaleString()}' MSL`,
        speed: `${randomResource.speedKnots || 210} kts`,
        heading: `${randomResource.heading}°`,
        payload: `${(randomResource.retardantGallons || 1200).toLocaleString()} gal`,
        frequency: '124.050 MHz',
      },
    };

    setDispatches(prev => [newDispatch, ...prev.slice(0, 39)]);
  }, [resources, wildfires]);

  const updateAirbaseStatus = useCallback((baseId: string, status: AirbaseResource['status']) => {
    setAirBases(prev => prev.map(b => (b.id === baseId || b.code === baseId) ? { ...b, status } : b));
    if (baseId === 'base-rohnerville' || baseId === 'FOT') {
      setHuuUnit(prev => ({
        ...prev,
        bases: {
          ...prev.bases,
          rohnervilleAirBase: {
            ...prev.bases.rohnervilleAirBase,
            status: status as any,
          },
        },
      }));
    } else if (baseId === 'base-kneeland' || baseId === 'O19') {
      setHuuUnit(prev => ({
        ...prev,
        bases: {
          ...prev.bases,
          kneelandHelitackBase: {
            ...prev.bases.kneelandHelitackBase,
            status: status as any,
          },
        },
      }));
    }
  }, []);

  const triggerBaseDispatch = useCallback((baseCode: string, customMessage?: string) => {
    const isFOT = baseCode === 'FOT' || baseCode === 'base-rohnerville';
    const isO19 = baseCode === 'O19' || baseCode === 'base-kneeland';
    const currentTime = new Date();
    const localTimeString = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const isoString = currentTime.toISOString();

    const callsign = isFOT ? 'TANKER-96' : isO19 ? 'COPTER-102' : 'ECC-DISPATCH';
    const assetName = isFOT ? 'S-2T Turbo Tracker (T-96)' : isO19 ? 'S-70M Firehawk (C-102)' : `${baseCode} Alert Aircraft`;
    const category: RealtimeDispatchEvent['category'] = isO19 ? 'helicopter' : isFOT ? 'air_tanker' : 'air_base';
    const defaultAction = isFOT 
      ? `CAL FIRE HUU: Tanker 96 scrambled from Rohnerville Air Base (FOT / Fortuna HQ); initial attack sortie en route`
      : isO19
      ? `CAL FIRE HUU: Copter 102 Firehawk airborne from Kneeland Helitack Base (O19) with 9-person rappel strike crew`
      : `Tactical dispatch declared for base ${baseCode}; airframes airborne and holding flight vectors`;

    const newDispatch: RealtimeDispatchEvent = {
      id: `disp-base-${Date.now()}`,
      timestampUtc: isoString,
      timestampLocal: localTimeString,
      timeAgoSec: 0,
      priority: 'FLASH',
      callsign,
      assetName,
      category,
      incidentName: 'Six Rivers Lightning Fire (HUU)',
      incidentId: 'INC-#HUU-FOT',
      actionText: customMessage || defaultAction,
      lat: isFOT ? 40.552 : isO19 ? 40.718 : 40.598,
      lng: isFOT ? -124.141 : isO19 ? -123.957 : -124.157,
      telemetrySnippet: {
        altitude: isFOT ? "3,800' MSL" : isO19 ? "2,800' MSL" : "4,500' MSL",
        speed: isFOT ? '215 kts' : isO19 ? '135 kts' : '220 kts',
        heading: isFOT ? '065°' : isO19 ? '085°' : '360°',
        payload: isFOT ? '1,200 gal Phos-Chek' : isO19 ? '1,000 gal Snorkel' : '1,200 gal',
        frequency: '122.925 MHz (HUU TAC-1)',
      },
    };

    setDispatches(prev => [newDispatch, ...prev.slice(0, 39)]);
    setHuuUnit(prev => ({
      ...prev,
      totalSortiesToday: prev.totalSortiesToday + 1,
    }));
  }, []);

  return (
    <LiveWildfireContext.Provider
      value={{
        wildfires,
        resources,
        dispatches,
        airBases,
        huuUnit,
        selectedBaseId,
        setSelectedBaseId,
        updateAirbaseStatus,
        triggerBaseDispatch,
        liveTimeUtc,
        liveTimeLocal,
        liveDate,
        totalAcres,
        averageContainment,
        activeAirframesCount,
        selectedWildfireId,
        selectedResourceId,
        setSelectedWildfireId,
        setSelectedResourceId,
        isLiveDrawerOpen,
        setIsLiveDrawerOpen,
        isLiveFeedPaused,
        setIsLiveFeedPaused,
        triggerManualDispatch,
        simulateNewIncident,
      }}
    >
      {children}
    </LiveWildfireContext.Provider>
  );
};

export const useLiveWildfire = () => {
  const context = useContext(LiveWildfireContext);
  if (!context) {
    throw new Error('useLiveWildfire must be used within a LiveWildfireProvider');
  }
  return context;
};
