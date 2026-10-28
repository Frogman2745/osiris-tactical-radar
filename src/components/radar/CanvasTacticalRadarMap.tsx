import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { WildfireAsset, RadarColorTheme, SectorPreset } from '../TacticalRadar';
import { projectGeo, GEO_BOUNDS } from './CaliforniaGeography';

interface CanvasTacticalRadarMapProps {
  filteredAssets: WildfireAsset[];
  selectedAssetId: string | null;
  onSelectAsset: (asset: WildfireAsset) => void;
  colorTheme: RadarColorTheme;
  sectorPreset: SectorPreset;
  isSweepActive: boolean;
  sweepSpeed: 'normal' | 'fast';
  showVectorTrails: boolean;
  showTFRZones: boolean;
  showTopography: boolean;
  showHydrography: boolean;
  showAirBases: boolean;
  showMilitaryBases: boolean;
  showAirways?: boolean;
  showWinds?: boolean;
  showClassBAirspace?: boolean;
  showRetardantDrops?: boolean;
  // Dynamic Data-Toggle Layer Props
  showWildfireIntensity?: boolean;
  showWindPatterns?: boolean;
  showResourceLocation?: boolean;
  highDensityMode: boolean;
  densityMultiplier?: number;
  onPlayBeep?: (freq?: number, type?: OscillatorType, duration?: number) => void;
  externalZoomScale?: number;
  onZoomChange?: (newZoom: number) => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onResetZoom?: () => void;
  highlightedIconCategory?: string | null;
  highVisIcons?: boolean;
  onToggleHighVisIcons?: () => void;
}

// Full description & identification details for each individual icon on the radar
export interface RadarIconDescription {
  id: string;
  name: string;
  callsign: string;
  category: 'c130' | 'air_tanker' | 'helicopter' | 'wildfire' | 'recon_lead' | 'air_base' | 'military_base' | 'airway_fix' | 'wind_station' | 'mountain_peak';
  categoryLabel: string;
  iconSymbol: string;
  iconVisualShape: string;
  iconRoleDescription: string;
  modelOrType?: string;
  status?: string;
  altitudeFt?: number;
  speedKnots?: number;
  heading?: number;
  lat: number;
  lng: number;
  fuelPct?: number;
  fuelGal?: number;
  retardantGal?: number;
  retardantCapacityGal?: number;
  fireRadiativePowerMW?: number;
  flameLengthFt?: string;
  spreadRateChPerHour?: number;
  acres?: number;
  containmentPct?: number;
  baseLocation?: string;
  assignedIncident?: string;
  screenPos?: { x: number; y: number };
  specs?: Record<string, string | number>;
  rawAsset?: WildfireAsset;
}

interface SurgeMarker {
  id: string;
  lat: number;
  lng: number;
  heading: number;
  speedKnots: number;
  altitudeFt: number;
  category: 'air_tanker' | 'helicopter' | 'recon_lead' | 'wildfire_hotspot';
  callsign: string;
}

interface AirwayFix {
  id: string;
  name: string;
  freq: string;
  lat: number;
  lng: number;
}

interface WindStation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  speedKnots: number;
  gustKnots: number;
  dirDeg: number;
  type: 'diablo' | 'santa_ana' | 'onshore' | 'sierra';
}

export function getRadarIconDescription(target: {
  type: 'asset' | 'airway' | 'wind' | 'peak';
  data: any;
}): RadarIconDescription {
  if (target.type === 'asset') {
    const asset: WildfireAsset = target.data;
    const isC130 =
      asset.modelOrType?.includes('C-130') ||
      asset.callsign?.includes('118') ||
      asset.callsign?.includes('116') ||
      asset.callsign?.includes('131') ||
      asset.name?.includes('C-130');

    // Live fuel calculations
    const fuelPct = asset.fuelPct ?? (isC130 ? 84 : asset.callsign?.includes('910') ? 62 : asset.callsign?.includes('96') ? 82 : asset.callsign?.includes('102') ? 76 : 74);
    const fuelCapacityGal = isC130 ? 6800 : asset.category === 'helicopter' ? 850 : 12500;
    const fuelGal = asset.fuelGal ?? Math.round((fuelPct / 100) * fuelCapacityGal);

    if (isC130) {
      return {
        id: asset.id,
        name: asset.name,
        callsign: asset.callsign,
        category: 'c130',
        categoryLabel: 'LOCKHEED C-130H // HEAVY MAFFS AIR TANKER',
        iconSymbol: '🛩️',
        iconVisualShape: '4-Engine Turboprop with High Straight Wing & Amber Nacelles',
        iconRoleDescription:
          'Tactical 4-engine turboprop heavy airtanker equipped with 4,000-gal MAFFS II pressurized constant-flow system. Lays continuous heavy chemical retardant barrier lines ahead of crowning wildfire fronts.',
        modelOrType: asset.modelOrType,
        status: asset.status,
        altitudeFt: asset.altitudeFt ?? 6200,
        speedKnots: asset.speedKnots ?? 245,
        heading: asset.heading ?? 38,
        lat: asset.lat,
        lng: asset.lng,
        fuelPct,
        fuelGal,
        retardantGal: asset.currentPayloadGal ?? 4000,
        retardantCapacityGal: asset.payloadCapacityGal ?? 4000,
        baseLocation: asset.baseLocation || 'McClellan Tanker Base (MCC)',
        assignedIncident: asset.assignedIncident || 'Active California Sector',
        specs: {
          Airframe: 'Lockheed C-130H Hercules',
          RetardantPayload: `${asset.currentPayloadGal?.toLocaleString() || 4000} Gal Phos-Chek`,
          DropSystem: 'MAFFS II Pressurized Constant-Flow Nozzle',
          BaseLogistics: asset.baseLocation || 'McClellan Tanker Base (MCC)',
          AssignedFire: asset.assignedIncident || 'Active California Sector',
        },
        rawAsset: asset,
      };
    }

    if (asset.category === 'air_tanker') {
      return {
        id: asset.id,
        name: asset.name,
        callsign: asset.callsign,
        category: 'air_tanker',
        categoryLabel: 'FIXED-WING AIR TANKER // VLAT & LAT BOMBER',
        iconSymbol: '✈️',
        iconVisualShape: 'Swept-Wing Jet / Turbo-Tracker Silhouette with Retardant Pod',
        iconRoleDescription:
          'Heavy/Large fixed-wing retardant bomber (DC-10 VLAT 9,400 gal / S-2T Tracker 1,200 gal). Drops Phos-Chek fire retardant on active ridgelines to halt wildfire advance and protect critical infrastructure.',
        modelOrType: asset.modelOrType,
        status: asset.status,
        altitudeFt: asset.altitudeFt ?? 4600,
        speedKnots: asset.speedKnots ?? 275,
        heading: asset.heading ?? 118,
        lat: asset.lat,
        lng: asset.lng,
        fuelPct,
        fuelGal,
        retardantGal: asset.currentPayloadGal ?? 3000,
        retardantCapacityGal: asset.payloadCapacityGal ?? 3000,
        baseLocation: asset.baseLocation || 'California Air Attack Base',
        assignedIncident: asset.assignedIncident || 'Wildfire Sector',
        specs: {
          Model: asset.modelOrType,
          Capacity: `${asset.payloadCapacityGal?.toLocaleString() || 3000} Gallons`,
          Base: asset.baseLocation || 'California Air Attack Base',
          Incident: asset.assignedIncident || 'Wildfire Sector',
        },
        rawAsset: asset,
      };
    }

    if (asset.category === 'helicopter') {
      return {
        id: asset.id,
        name: asset.name,
        callsign: asset.callsign,
        category: 'helicopter',
        categoryLabel: 'HELITACK COPTER // TACTICAL WATER/FOAM BUCKET',
        iconSymbol: '🚁',
        iconVisualShape: 'Rotary Wing Airframe with Animated 4-Blade Rotor Disc & Tail Rotor',
        iconRoleDescription:
          'Type 1/2 tactical helitack aircraft (CH-47 Chinook, S-70M Firehawk, S-64 Skycrane). Delivers precision water/foam drops directly onto flare-ups and inserts initial attack crews.',
        modelOrType: asset.modelOrType,
        status: asset.status,
        altitudeFt: asset.altitudeFt ?? 2800,
        speedKnots: asset.speedKnots ?? 135,
        heading: asset.heading ?? 45,
        lat: asset.lat,
        lng: asset.lng,
        fuelPct,
        fuelGal,
        retardantGal: asset.currentPayloadGal ?? 1000,
        retardantCapacityGal: asset.payloadCapacityGal ?? 1000,
        baseLocation: asset.baseLocation || 'Helitack Base',
        assignedIncident: asset.assignedIncident || 'Wildfire Incident Sector',
        specs: {
          Model: asset.modelOrType,
          BucketCapacity: `${asset.payloadCapacityGal?.toLocaleString() || 1000} Gal Snorkel/Tank`,
          Base: asset.baseLocation || 'Helitack Base',
          TacticalRole: 'Precision Hotspot Suppression & Crew Transport',
        },
        rawAsset: asset,
      };
    }

    if (asset.category === 'wildfire') {
      const frp = asset.fireRadiativePowerMW ?? (asset.callsign?.includes('SHASTA') ? 184.2 : asset.callsign?.includes('SIX-RIVERS') ? 45.2 : 96.5);
      const flame = asset.flameLengthFt ?? '12-25 ft';
      const spread = asset.spreadRateChPerHour ?? 24;

      return {
        id: asset.id,
        name: asset.name,
        callsign: asset.callsign,
        category: 'wildfire',
        categoryLabel: 'ACTIVE WILDFIRE // NASA FIRMS THERMAL DETECTION',
        iconSymbol: '🔥',
        iconVisualShape: 'Multi-Ring Pulsing Thermal Radiant Corona & Flame Core',
        iconRoleDescription:
          'Active wildland fire perimeter verified via satellite infrared detections (VIIRS/MODIS) and airborne optical sensors. Monitored for flame length, rate of spread, and containment progress.',
        modelOrType: asset.modelOrType,
        status: asset.status,
        lat: asset.lat,
        lng: asset.lng,
        acres: asset.acreage ?? 1840,
        containmentPct: asset.containmentPercent ?? 35,
        fireRadiativePowerMW: frp,
        flameLengthFt: flame,
        spreadRateChPerHour: spread,
        assignedIncident: asset.name,
        specs: {
          BurnArea: `${asset.acreage?.toLocaleString() || '1,840'} Acres`,
          Containment: `${asset.containmentPercent ?? 0}% Contained`,
          FireRadiativePower: `${frp} MW`,
          FlameLengths: flame,
          FuelModel: asset.fuelModel || 'Timber / Chaparral',
        },
        rawAsset: asset,
      };
    }

    if (asset.category === 'air_base') {
      return {
        id: asset.id,
        name: asset.name,
        callsign: asset.callsign,
        category: 'air_base',
        categoryLabel: 'CAL FIRE TACTICAL AIR ATTACK BASE // RELOADING HUB',
        iconSymbol: '🛫',
        iconVisualShape: 'Dual Crossed Runways with Luminous Airfield Beacon & Loading Pits',
        iconRoleDescription:
          'State wildland aviation facility equipped with high-throughput Phos-Chek retardant mixing pits, aviation turbine fuel farms, and rapid turnaround ramps with under 15-minute turnaround SLA.',
        modelOrType: asset.modelOrType,
        status: asset.status,
        lat: asset.lat,
        lng: asset.lng,
        retardantGal: asset.currentPayloadGal ?? 120000,
        retardantCapacityGal: asset.payloadCapacityGal ?? 150000,
        baseLocation: asset.name,
        specs: {
          FacilityType: 'CAL FIRE Reloading Hub',
          RetardantStorage: `${asset.payloadCapacityGal?.toLocaleString() || '150,000'} Gal`,
          Location: asset.baseLocation || 'California',
        },
        rawAsset: asset,
      };
    }

    if (asset.category === 'military_base') {
      return {
        id: asset.id,
        name: asset.name,
        callsign: asset.callsign,
        category: 'military_base',
        categoryLabel: 'DoD MILITARY AIRFIELD // JOINT DEFENSE & MAFFS BASE',
        iconSymbol: '🛡️',
        iconVisualShape: 'Dual Crossed Runway Airfield with Defense Shield Emblem',
        iconRoleDescription:
          'Active Department of Defense installation supporting Air National Guard MAFFS wings, heavy C-17/C-130 transport staging, and interagency wildfire logistics.',
        modelOrType: asset.modelOrType,
        status: asset.status,
        lat: asset.lat,
        lng: asset.lng,
        retardantGal: asset.currentPayloadGal ?? 160000,
        retardantCapacityGal: asset.payloadCapacityGal ?? 200000,
        baseLocation: asset.name,
        specs: {
          BranchAgency: 'DoD / Air National Guard',
          StationSquadron: asset.callsign,
          OperationalRole: 'Federal Joint Aerial Firefighting Staging',
        },
        rawAsset: asset,
      };
    }
  } else if (target.type === 'airway') {
    const fix = target.data;
    return {
      id: fix.id,
      name: fix.name,
      callsign: fix.id,
      category: 'airway_fix',
      categoryLabel: 'VICTOR AIRWAY VOR // FEDERAL NAVIGATION FIX',
      iconSymbol: '🧭',
      iconVisualShape: 'Navigation Fix Triangle with VHF Frequency Badge',
      iconRoleDescription:
        'Federal aviation VHF Omnidirectional Range (VOR) navigation beacon and victor airway waypoint for strategic transit corridor deconfliction.',
      lat: fix.lat,
      lng: fix.lng,
      specs: {
        WaypointID: fix.id,
        VORFrequency: `${fix.freq} MHz`,
        Role: 'Airspace Deconfliction Fix',
      },
    };
  } else if (target.type === 'wind') {
    const wind = target.data;
    return {
      id: wind.id,
      name: wind.name,
      callsign: wind.id,
      category: 'wind_station',
      categoryLabel: 'METEOROLOGICAL SENSOR // SURFACE WIND VECTOR',
      iconSymbol: '💨',
      iconVisualShape: 'Directional Wind Barb Arrow with Speed & Gust Feather Flags',
      iconRoleDescription:
        'Remote automated meteorological sensor measuring live wind speed, peak gusts, and directional vector for predicting fire runs.',
      lat: wind.lat,
      lng: wind.lng,
      speedKnots: wind.speedKnots,
      heading: wind.dirDeg,
      specs: {
        SustainedVelocity: `${wind.speedKnots} Knots`,
        PeakGusts: `${wind.gustKnots} Knots`,
        CompassHeading: `${wind.dirDeg}° (${wind.type.toUpperCase()} VECTOR)`,
      },
    };
  } else if (target.type === 'peak') {
    const peak = target.data;
    return {
      id: peak.name,
      name: peak.name,
      callsign: peak.name,
      category: 'mountain_peak',
      categoryLabel: 'TOPOGRAPHICAL OBSTACLE // MOUNTAIN SUMMIT',
      iconSymbol: '⛰️',
      iconVisualShape: 'Mountain Summit Elevation Contour Triangle with Snowcap Accent',
      iconRoleDescription:
        'Prominent elevation obstacle. Generates mechanical wind shear, lee-side downdrafts, and terrain hazards requiring strict minimum safe altitude margins.',
      lat: peak.lat,
      lng: peak.lng,
      specs: {
        PeakElevation: `${peak.elev} MSL`,
        MinimumSafeAltitude: 'Peak Elevation + 2,000 ft AGL',
      },
    };
  }

  return {
    id: 'unknown',
    name: 'Tactical Asset',
    callsign: 'TGT',
    category: 'air_tanker',
    categoryLabel: 'TACTICAL RADAR TARGET',
    iconSymbol: '⌖',
    iconVisualShape: 'Target Symbol',
    iconRoleDescription: 'Operational asset tracked on OSIRIS Tactical Radar.',
    lat: 37,
    lng: -120,
  };
}

export const CanvasTacticalRadarMap: React.FC<CanvasTacticalRadarMapProps> = ({
  filteredAssets,
  selectedAssetId,
  onSelectAsset,
  colorTheme,
  sectorPreset,
  isSweepActive,
  sweepSpeed,
  showVectorTrails,
  showTFRZones,
  showTopography,
  showHydrography,
  showAirBases,
  showMilitaryBases,
  showAirways = true,
  showWinds = true,
  showClassBAirspace = true,
  showRetardantDrops = true,
  showWildfireIntensity = true,
  showWindPatterns = true,
  showResourceLocation = true,
  highDensityMode,
  densityMultiplier = 1500,
  onPlayBeep,
  externalZoomScale,
  onZoomChange,
  highlightedIconCategory = null,
  highVisIcons = true,
  onToggleHighVisIcons,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Hover state for interactive tooltips
  const [hoveredTarget, setHoveredTarget] = useState<RadarIconDescription | null>(null);

  // High-Vis local toggle fallback
  const [localHighVis, setLocalHighVis] = useState<boolean>(highVisIcons);
  const effectiveHighVis = highVisIcons ?? localHighVis;

  // Refs for 60 FPS animation loop synchronization
  const hoveredTargetRef = useRef<RadarIconDescription | null>(hoveredTarget);
  hoveredTargetRef.current = hoveredTarget;

  const highlightedCategoryRef = useRef<string | null | undefined>(highlightedIconCategory);
  highlightedCategoryRef.current = highlightedIconCategory;

  // Animation sweep angle in radians
  const sweepAngleRef = useRef<number>(0);
  const animationFrameIdRef = useRef<number>(0);

  // User zoom scale & pan offset
  const [internalZoomScale, setInternalZoomScale] = useState<number>(externalZoomScale ?? 1.0);
  const zoomScale = externalZoomScale ?? internalZoomScale;
  const zoomScaleRef = useRef<number>(zoomScale);
  zoomScaleRef.current = zoomScale;

  const updateZoom = useCallback(
    (newZoom: number) => {
      const clamped = Math.max(0.7, Math.min(6.0, +newZoom.toFixed(2)));
      setInternalZoomScale(clamped);
      if (onZoomChange) {
        onZoomChange(clamped);
      }
    },
    [onZoomChange]
  );

  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ clientX: number; clientY: number; panX: number; panY: number } | null>(null);
  const didDragRef = useRef<boolean>(false);

  // Sector viewBox mapping for canvas transform
  const baseSectorViewBox = useMemo(() => {
    switch (sectorPreset) {
      case 'huu_redwood':
        return { x: 5, y: 10, width: 260, height: 210, name: 'CAL FIRE HUU REDWOOD SECTOR (FORTUNA / ROHNERVILLE / KNEELAND)' };
      case 'norcal':
        return { x: 30, y: 10, width: 440, height: 320, name: 'NORCAL CASCADE SECTOR' };
      case 'central':
        return { x: 130, y: 160, width: 460, height: 330, name: 'CENTRAL SIERRA & BAY SECTOR' };
      case 'socal':
        return { x: 320, y: 300, width: 460, height: 320, name: 'SOCAL ANGELES & SAN DIEGO SECTOR' };
      case 'statewide':
      default:
        return { x: 0, y: 0, width: 800, height: 600, name: 'STATEWIDE CALIFORNIA THEATER' };
    }
  }, [sectorPreset]);

  // Compute composite sectorViewBox factoring in user interactive zoom & pan
  const sectorViewBox = useMemo(() => {
    const width = baseSectorViewBox.width / zoomScale;
    const height = baseSectorViewBox.height / zoomScale;
    const centerX = baseSectorViewBox.x + baseSectorViewBox.width / 2 + panOffset.x;
    const centerY = baseSectorViewBox.y + baseSectorViewBox.height / 2 + panOffset.y;
    const x = centerX - width / 2;
    const y = centerY - height / 2;
    return { x, y, width, height, name: baseSectorViewBox.name };
  }, [baseSectorViewBox, zoomScale, panOffset]);

  // Modernized Theme Palette (Crisp, High-Contrast, Anti-Pixelated)
  const themeColors = useMemo(() => {
    switch (colorTheme) {
      case 'flir':
        return {
          bg: '#080302',
          landFill: '#160805',
          coastStroke: '#b45309',
          gridStroke: '#3a1309',
          ring: '#f97316',
          sweepBeam: 'rgba(249, 115, 22, 0.45)',
          sweepTrail: 'rgba(234, 88, 12, 0.1)',
          tankerColor: '#fdba74',
          heliColor: '#fde047',
          fireColor: '#ef4444',
          reticleColor: '#f97316',
          airwayStroke: '#7c2d12',
          windColor: '#fdba74',
          hudBorder: '#ea580c',
        };
      case 'nvg':
        return {
          bg: '#020d06',
          landFill: '#061a0f',
          coastStroke: '#15803d',
          gridStroke: '#072e18',
          ring: '#22c55e',
          sweepBeam: 'rgba(34, 197, 94, 0.45)',
          sweepTrail: 'rgba(22, 163, 74, 0.1)',
          tankerColor: '#86efac',
          heliColor: '#bbf7d0',
          fireColor: '#ef4444',
          reticleColor: '#22c55e',
          airwayStroke: '#064e3b',
          windColor: '#86efac',
          hudBorder: '#16a34a',
        };
      case 'cyan':
      default:
        return {
          bg: '#030814',
          landFill: '#061325',
          coastStroke: '#0284c7',
          gridStroke: '#0c2742',
          ring: '#06b6d4',
          sweepBeam: 'rgba(6, 182, 212, 0.45)',
          sweepTrail: 'rgba(8, 145, 178, 0.1)',
          tankerColor: '#38bdf8',
          heliColor: '#34d399',
          fireColor: '#ef4444',
          reticleColor: '#38bdf8',
          airwayStroke: '#0e415a',
          windColor: '#38bdf8',
          hudBorder: '#0284c7',
        };
    }
  }, [colorTheme]);

  // Major Federal Victor Airway Fixes & VORs
  const airwayFixes = useMemo<AirwayFix[]>(
    () => [
      { id: 'FOT-VOR', name: 'ROHNERVILLE VOR', freq: '114.0', lat: 40.58, lng: -124.11 },
      { id: 'RBL', name: 'RED BLUFF VOR', freq: '115.7', lat: 40.16, lng: -122.24 },
      { id: 'SAC', name: 'SACRAMENTO VOR', freq: '115.2', lat: 38.45, lng: -121.5 },
      { id: 'MOD', name: 'MODESTO VOR', freq: '114.6', lat: 37.63, lng: -120.96 },
      { id: 'CZQ', name: 'CLOVIS VOR', freq: '112.9', lat: 36.88, lng: -119.78 },
      { id: 'EHF', name: 'SHAFTER VOR', freq: '115.4', lat: 35.48, lng: -119.09 },
      { id: 'PMD', name: 'PALMDALE VOR', freq: '114.5', lat: 34.6, lng: -118.06 },
      { id: 'VNY', name: 'VAN NUYS VOR', freq: '113.1', lat: 34.21, lng: -118.49 },
      { id: 'PSP', name: 'PALM SPRINGS VOR', freq: '115.5', lat: 33.82, lng: -116.51 },
      { id: 'MZB', name: 'MISSION BAY VOR', freq: '117.8', lat: 32.78, lng: -117.22 },
    ],
    []
  );

  // Mountain Peaks
  const mountainPeaks = useMemo(
    () => [
      { name: 'MT SHASTA', elev: "14,179'", lat: 41.41, lng: -122.19 },
      { name: 'MT WHITNEY', elev: "14,505'", lat: 36.58, lng: -118.29 },
      { name: 'LASSEN PEAK', elev: "10,457'", lat: 40.49, lng: -121.51 },
      { name: 'MT DIABLO', elev: "3,849'", lat: 37.88, lng: -121.91 },
      { name: 'SAN GORGONIO', elev: "11,503'", lat: 34.1, lng: -116.82 },
      { name: 'MT TAMALPAIS', elev: "2,571'", lat: 37.92, lng: -122.6 },
    ],
    []
  );

  // Surface Wind Stations
  const windStations = useMemo<WindStation[]>(
    () => [
      { id: 'W-HUU', name: 'HUMBOLDT COAST PASS', lat: 40.75, lng: -124.2, speedKnots: 16, gustKnots: 24, dirDeg: 320, type: 'onshore' },
      { id: 'W-SHASTA', name: 'SHASTA PASS', lat: 40.7, lng: -122.3, speedKnots: 18, gustKnots: 26, dirDeg: 340, type: 'onshore' },
      { id: 'W-VALLEY', name: 'SACRAMENTO CORRIDOR', lat: 38.6, lng: -121.55, speedKnots: 15, gustKnots: 22, dirDeg: 355, type: 'onshore' },
      { id: 'W-DIABLO', name: 'DIABLO GAP SURGE', lat: 37.85, lng: -121.8, speedKnots: 24, gustKnots: 36, dirDeg: 45, type: 'diablo' },
      { id: 'W-SIERRA', name: 'TIOGA PASS RIDGE', lat: 37.9, lng: -119.3, speedKnots: 16, gustKnots: 24, dirDeg: 240, type: 'sierra' },
      { id: 'W-SO-CAL', name: 'SANTA ANA PASS', lat: 34.3, lng: -117.4, speedKnots: 32, gustKnots: 48, dirDeg: 60, type: 'santa_ana' },
    ],
    []
  );

  // High-Density Surge Markers
  const surgeMarkers = useMemo<SurgeMarker[]>(() => {
    if (!highDensityMode) return [];
    const count = Math.min(2000, densityMultiplier);
    const markers: SurgeMarker[] = [];
    const fireHotspots = [
      { lat: 40.78, lng: -123.75, name: 'SIX-RIVERS' },
      { lat: 40.85, lng: -122.45, name: 'SHASTA' },
      { lat: 39.8, lng: -121.5, name: 'DIXIE' },
      { lat: 36.15, lng: -121.65, name: 'BIG-SUR' },
      { lat: 33.45, lng: -116.7, name: 'CLEVELAND' },
      { lat: 34.32, lng: -118.06, name: 'ANGELES' },
    ];

    for (let i = 0; i < count; i++) {
      const center = fireHotspots[i % fireHotspots.length];
      const spreadLat = (Math.random() - 0.5) * 1.6;
      const spreadLng = (Math.random() - 0.5) * 2.0;
      const isAircraft = i % 4 !== 0;

      markers.push({
        id: `surge-${i}`,
        lat: center.lat + spreadLat,
        lng: center.lng + spreadLng,
        heading: Math.floor(Math.random() * 360),
        speedKnots: isAircraft ? 110 + Math.floor(Math.random() * 160) : 0,
        altitudeFt: isAircraft ? 1800 + Math.floor(Math.random() * 6500) : 0,
        category: !isAircraft ? 'wildfire_hotspot' : i % 3 === 0 ? 'helicopter' : 'air_tanker',
        callsign: !isAircraft ? `FIRMS-SURGE-${i}` : `TAC-${i % 80}`,
      });
    }
    return markers;
  }, [highDensityMode, densityMultiplier]);

  // Wheel Zoom Listener
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const clientY = e.clientY - rect.top;
      const normX = clientX / rect.width;
      const normY = clientY / rect.height;

      const zoomFactor = e.deltaY < 0 ? 1.15 : 0.87;
      const currentZoom = zoomScaleRef.current;
      const nextZoom = Math.min(6.0, Math.max(0.7, +(currentZoom * zoomFactor).toFixed(2)));

      const baseW = baseSectorViewBox.width;
      const baseH = baseSectorViewBox.height;

      const oldW = baseW / currentZoom;
      const oldH = baseH / currentZoom;
      const newW = baseW / nextZoom;
      const newH = baseH / nextZoom;

      const focusX = normX - 0.5;
      const focusY = normY - 0.5;

      const deltaX = focusX * (oldW - newW);
      const deltaY = focusY * (oldH - newH);

      setPanOffset((prevPan) => ({
        x: Math.max(-500, Math.min(500, prevPan.x + deltaX)),
        y: Math.max(-400, Math.min(400, prevPan.y + deltaY)),
      }));

      updateZoom(nextZoom);
    };

    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [baseSectorViewBox, updateZoom]);

  // Mouse Down for drag panning
  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button === 0 || e.button === 1) {
      dragStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        panX: panOffset.x,
        panY: panOffset.y,
      };
      didDragRef.current = false;
      setIsDragging(true);
    }
  }, [panOffset]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    dragStartRef.current = null;
  }, []);

  // Screen space conversion helpers
  const getScreenFromGeo = useCallback(
    (lat: number, lng: number, width: number, height: number) => {
      const pt = projectGeo(lat, lng);
      const sx = ((pt.x - sectorViewBox.x) / sectorViewBox.width) * width;
      const sy = ((pt.y - sectorViewBox.y) / sectorViewBox.height) * height;
      return { x: sx, y: sy };
    },
    [sectorViewBox]
  );

  // Canvas Mouse Move (Screen space hit detection with dynamic layer awareness)
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      if (isDragging && dragStartRef.current) {
        const dx = e.clientX - dragStartRef.current.clientX;
        const dy = e.clientY - dragStartRef.current.clientY;

        if (Math.hypot(dx, dy) > 4) {
          didDragRef.current = true;
        }

        const scaleFactorX = sectorViewBox.width / rect.width;
        const scaleFactorY = sectorViewBox.height / rect.height;

        setPanOffset({
          x: dragStartRef.current.panX - dx * scaleFactorX,
          y: dragStartRef.current.panY - dy * scaleFactorY,
        });
        return;
      }

      // Exact Screen-Space Hit Testing (Generous 26px - 34px radius for effortless selection)
      const hitRadius = effectiveHighVis ? 34 : 28;
      let foundTarget: RadarIconDescription | null = null;
      let minDistance = hitRadius;

      // 1. Assets (Aircraft & Wildfires & Bases)
      for (const asset of filteredAssets) {
        // Obey layer toggles:
        if (asset.category === 'wildfire' && showWildfireIntensity === false) continue;
        if (
          (asset.category === 'air_tanker' ||
            asset.category === 'helicopter' ||
            asset.category === 'recon_lead' ||
            asset.category === 'air_base' ||
            asset.category === 'military_base') &&
          showResourceLocation === false
        ) {
          continue;
        }

        const sp = getScreenFromGeo(asset.lat, asset.lng, rect.width, rect.height);
        const dist = Math.hypot(sp.x - mouseX, sp.y - mouseY);

        // Boost priority for moving aircraft & active fires
        const isPriority = asset.category === 'air_tanker' || asset.category === 'helicopter' || asset.category === 'wildfire';
        const weightedDist = isPriority ? dist * 0.8 : dist;

        if (weightedDist < minDistance) {
          minDistance = weightedDist;
          foundTarget = getRadarIconDescription({ type: 'asset', data: asset });
          if (foundTarget) {
            foundTarget.screenPos = { x: sp.x, y: sp.y };
          }
        }
      }

      // 2. Airway Fixes
      if (!foundTarget && showAirways && showResourceLocation !== false) {
        for (const fix of airwayFixes) {
          const sp = getScreenFromGeo(fix.lat, fix.lng, rect.width, rect.height);
          const dist = Math.hypot(sp.x - mouseX, sp.y - mouseY);
          if (dist < minDistance) {
            minDistance = dist;
            foundTarget = getRadarIconDescription({ type: 'airway', data: fix });
            if (foundTarget) foundTarget.screenPos = { x: sp.x, y: sp.y };
          }
        }
      }

      // 3. Winds
      if (!foundTarget && showWinds && showWindPatterns !== false) {
        for (const wind of windStations) {
          const sp = getScreenFromGeo(wind.lat, wind.lng, rect.width, rect.height);
          const dist = Math.hypot(sp.x - mouseX, sp.y - mouseY);
          if (dist < minDistance) {
            minDistance = dist;
            foundTarget = getRadarIconDescription({ type: 'wind', data: wind });
            if (foundTarget) foundTarget.screenPos = { x: sp.x, y: sp.y };
          }
        }
      }

      setHoveredTarget(foundTarget);
    },
    [
      isDragging,
      filteredAssets,
      showAirways,
      showWinds,
      showWildfireIntensity,
      showWindPatterns,
      showResourceLocation,
      airwayFixes,
      windStations,
      getScreenFromGeo,
      effectiveHighVis,
      sectorViewBox,
    ]
  );

  // Click handler
  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (didDragRef.current) {
        didDragRef.current = false;
        return;
      }

      if (hoveredTarget?.rawAsset) {
        onSelectAsset(hoveredTarget.rawAsset);
        onPlayBeep?.(hoveredTarget.rawAsset.category === 'wildfire' ? 1200 : 900, 'triangle', 0.06);
      }
    },
    [hoveredTarget, onSelectAsset, onPlayBeep]
  );

  // 60 FPS Canvas Rendering Engine
  useEffect(() => {
    let isRunning = true;

    const render = () => {
      if (!isRunning) return;

      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) {
        animationFrameIdRef.current = requestAnimationFrame(render);
        return;
      }

      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width === 0 || height === 0) {
        animationFrameIdRef.current = requestAnimationFrame(render);
        return;
      }

      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Update Sweep Angle
      if (isSweepActive) {
        const speed = sweepSpeed === 'fast' ? 0.045 : 0.02;
        sweepAngleRef.current = (sweepAngleRef.current + speed) % (Math.PI * 2);
      }
      const currentSweepAngle = sweepAngleRef.current;

      ctx.save();
      // Scale by DPR so everything drawn in canvas logical screen coordinates is razor sharp
      ctx.scale(dpr, dpr);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // 1. Clear background (Deep tactical ocean slate)
      ctx.fillStyle = themeColors.bg;
      ctx.fillRect(0, 0, width, height);

      // Helper: Geo coordinate (800x600 space) -> Screen coordinate (width x height space)
      const toScreen = (gx: number, gy: number) => {
        return {
          x: ((gx - sectorViewBox.x) / sectorViewBox.width) * width,
          y: ((gy - sectorViewBox.y) / sectorViewBox.height) * height,
        };
      };

      const geoToScreen = (lat: number, lng: number) => {
        const pt = projectGeo(lat, lng);
        return toScreen(pt.x, pt.y);
      };

      // 2. Coordinate Graticule Grid Lines (Lat / Lng)
      ctx.strokeStyle = themeColors.gridStroke;
      ctx.lineWidth = 0.8;
      ctx.setLineDash([3, 5]);

      [42, 40, 38, 36, 34, 32].forEach((lat) => {
        const p1 = geoToScreen(lat, -125.0);
        const p2 = geoToScreen(lat, -113.8);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.fillText(`${lat}°N`, 8, Math.max(12, Math.min(height - 10, p1.y - 2)));
      });

      [-124, -122, -120, -118, -116, -114].forEach((lng) => {
        const p1 = geoToScreen(42.1, lng);
        const p2 = geoToScreen(32.1, lng);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.fillText(`${Math.abs(lng)}°W`, Math.max(10, Math.min(width - 40, p1.x + 3)), height - 8);
      });
      ctx.setLineDash([]);

      // 3. California Coastline Polygon
      const coastPoints = [
        { lat: 42.0, lng: -124.21 },
        { lat: 41.78, lng: -124.25 },
        { lat: 41.54, lng: -124.08 },
        { lat: 41.05, lng: -124.15 },
        { lat: 40.76, lng: -124.23 }, // Humboldt Bay / Fortuna sector
        { lat: 40.44, lng: -124.41 }, // Cape Mendocino
        { lat: 40.26, lng: -124.36 },
        { lat: 40.02, lng: -124.07 },
        { lat: 39.43, lng: -123.81 },
        { lat: 39.3, lng: -123.8 },
        { lat: 38.95, lng: -123.74 },
        { lat: 38.71, lng: -123.53 },
        { lat: 38.51, lng: -123.25 },
        { lat: 38.45, lng: -123.13 },
        { lat: 38.31, lng: -123.06 },
        { lat: 38.23, lng: -122.98 },
        { lat: 37.99, lng: -123.02 },
        { lat: 37.91, lng: -122.68 },
        { lat: 37.82, lng: -122.53 },
        { lat: 37.78, lng: -122.51 },
        { lat: 37.59, lng: -122.51 },
        { lat: 37.5, lng: -122.49 },
        { lat: 37.18, lng: -122.39 },
        { lat: 37.11, lng: -122.33 },
        { lat: 36.96, lng: -122.01 },
        { lat: 36.8, lng: -121.79 },
        { lat: 36.63, lng: -121.93 },
        { lat: 36.58, lng: -121.98 },
        { lat: 36.52, lng: -121.95 },
        { lat: 36.31, lng: -121.9 },
        { lat: 36.18, lng: -121.7 },
        { lat: 35.89, lng: -121.46 },
        { lat: 35.66, lng: -121.28 },
        { lat: 35.45, lng: -120.9 },
        { lat: 35.37, lng: -120.86 },
        { lat: 35.25, lng: -120.9 },
        { lat: 35.17, lng: -120.65 },
        { lat: 34.9, lng: -120.66 },
        { lat: 34.75, lng: -120.64 },
        { lat: 34.58, lng: -120.65 },
        { lat: 34.45, lng: -120.47 },
        { lat: 34.43, lng: -119.83 },
        { lat: 34.4, lng: -119.52 },
        { lat: 34.2, lng: -119.22 },
        { lat: 34.09, lng: -119.06 },
        { lat: 34.0, lng: -118.8 },
        { lat: 33.98, lng: -118.45 },
        { lat: 33.74, lng: -118.4 },
        { lat: 33.7, lng: -118.28 },
        { lat: 33.74, lng: -118.19 },
        { lat: 33.65, lng: -117.98 },
        { lat: 33.6, lng: -117.88 },
        { lat: 33.46, lng: -117.71 },
        { lat: 33.2, lng: -117.38 },
        { lat: 33.04, lng: -117.29 },
        { lat: 32.85, lng: -117.27 },
        { lat: 32.75, lng: -117.25 },
        { lat: 32.67, lng: -117.24 },
        { lat: 32.62, lng: -117.13 },
        { lat: 32.53, lng: -117.12 },
        // Border points
        { lat: 32.75, lng: -114.72 },
        { lat: 33.61, lng: -114.59 },
        { lat: 34.3, lng: -114.15 },
        { lat: 34.84, lng: -114.61 },
        { lat: 35.0, lng: -114.64 },
        { lat: 39.0, lng: -120.0 },
        { lat: 42.0, lng: -120.0 },
      ];

      ctx.beginPath();
      coastPoints.forEach((pt, idx) => {
        const sp = geoToScreen(pt.lat, pt.lng);
        if (idx === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      });
      ctx.closePath();
      ctx.fillStyle = themeColors.landFill;
      ctx.fill();
      ctx.strokeStyle = themeColors.coastStroke;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // 4. Central Valley Basin Accent
      const cvPoints = [
        { lat: 40.6, lng: -122.4 },
        { lat: 40.0, lng: -122.2 },
        { lat: 38.5, lng: -121.5 },
        { lat: 36.8, lng: -120.2 },
        { lat: 35.2, lng: -119.0 },
        { lat: 35.0, lng: -119.3 },
        { lat: 36.5, lng: -120.7 },
        { lat: 38.3, lng: -121.9 },
        { lat: 39.8, lng: -122.5 },
      ];
      ctx.beginPath();
      cvPoints.forEach((pt, idx) => {
        const sp = geoToScreen(pt.lat, pt.lng);
        if (idx === 0) ctx.moveTo(sp.x, sp.y);
        else ctx.lineTo(sp.x, sp.y);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(16, 185, 129, 0.04)';
      ctx.fill();

      // 5. Inland Lakes
      const tahoe = geoToScreen(39.09, -120.03);
      ctx.fillStyle = themeColors.bg;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(tahoe.x, tahoe.y, 6, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const salton = geoToScreen(33.35, -115.85);
      ctx.beginPath();
      ctx.ellipse(salton.x, salton.y, 12, 6, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 6. Federal Victor Airways (Resource Location layer)
      if (showAirways && showResourceLocation !== false) {
        ctx.strokeStyle = themeColors.airwayStroke;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);

        const v23Points = [
          { lat: 40.58, lng: -124.11 }, // FOT
          { lat: 37.62, lng: -122.37 }, // SFO
          { lat: 35.65, lng: -120.65 },
          { lat: 34.43, lng: -119.83 },
          { lat: 32.78, lng: -117.22 },
        ];
        ctx.beginPath();
        v23Points.forEach((pt, idx) => {
          const sp = geoToScreen(pt.lat, pt.lng);
          if (idx === 0) ctx.moveTo(sp.x, sp.y);
          else ctx.lineTo(sp.x, sp.y);
        });
        ctx.stroke();

        const v25Points = [
          { lat: 40.16, lng: -122.24 }, // RBL
          { lat: 38.45, lng: -121.5 }, // SAC
          { lat: 37.63, lng: -120.96 }, // MOD
          { lat: 36.88, lng: -119.78 }, // CZQ
          { lat: 35.48, lng: -119.09 }, // EHF
        ];
        ctx.beginPath();
        v25Points.forEach((pt, idx) => {
          const sp = geoToScreen(pt.lat, pt.lng);
          if (idx === 0) ctx.moveTo(sp.x, sp.y);
          else ctx.lineTo(sp.x, sp.y);
        });
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 7. Retardant Drop Swaths (Resource Location layer)
      if (showRetardantDrops && showResourceLocation !== false) {
        filteredAssets
          .filter((a) => a.category === 'air_tanker' && a.status === 'Retardant Drop')
          .forEach((tanker) => {
            const sp = geoToScreen(tanker.lat, tanker.lng);
            const headingRad = ((tanker.heading || 0) * Math.PI) / 180;

            ctx.save();
            ctx.translate(sp.x, sp.y);
            ctx.rotate(headingRad);

            const grad = ctx.createLinearGradient(0, 0, 0, 60);
            grad.addColorStop(0, 'rgba(239, 68, 68, 0.9)');
            grad.addColorStop(0.5, 'rgba(244, 63, 94, 0.5)');
            grad.addColorStop(1, 'rgba(244, 63, 94, 0)');

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(-8, 4);
            ctx.lineTo(-14, 55);
            ctx.lineTo(14, 55);
            ctx.lineTo(8, 4);
            ctx.closePath();
            ctx.fill();

            ctx.restore();
          });
      }

      // 8. TFR Wildfire NOTAM Flight Restrictions (Wildfire Intensity layer)
      if (showTFRZones && showWildfireIntensity !== false) {
        filteredAssets
          .filter((a) => a.category === 'wildfire')
          .forEach((fire) => {
            const sp = geoToScreen(fire.lat, fire.lng);
            ctx.strokeStyle = '#ef4444';
            ctx.fillStyle = 'rgba(239, 68, 68, 0.08)';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, 32, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#ef4444';
            ctx.font = '700 9px "JetBrains Mono", monospace';
            ctx.fillText("TFR 5NM SFC-12,500' MSL", sp.x - 48, sp.y + 44);
          });
      }

      // 9. Rotating Radar Phased Array Sweep Beam
      if (isSweepActive) {
        const cx = width / 2;
        const cy = height / 2;
        const beamRadius = Math.max(width, height) * 0.9;

        ctx.save();
        ctx.translate(cx, cy);

        const coneAngle = 0.4;
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, beamRadius);
        grad.addColorStop(0, themeColors.sweepBeam);
        grad.addColorStop(0.7, themeColors.sweepTrail);
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, beamRadius, currentSweepAngle - coneAngle, currentSweepAngle);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = themeColors.reticleColor;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(currentSweepAngle) * beamRadius, Math.sin(currentSweepAngle) * beamRadius);
        ctx.stroke();

        ctx.restore();
      }

      // 10. High-Density Surge Blips
      if (highDensityMode && surgeMarkers.length > 0) {
        surgeMarkers.forEach((sm) => {
          if (sm.category === 'wildfire_hotspot' && showWildfireIntensity === false) return;
          if (sm.category !== 'wildfire_hotspot' && showResourceLocation === false) return;

          const sp = geoToScreen(sm.lat, sm.lng);
          if (sp.x < 0 || sp.x > width || sp.y < 0 || sp.y > height) return;

          if (sm.category === 'wildfire_hotspot') {
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(sp.x - 2, sp.y - 2, 4, 4);
          } else {
            ctx.fillStyle = sm.category === 'air_tanker' ? '#38bdf8' : '#34d399';
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }

      // 11. Tactical Assets & Icons in Screen Space
      const iconScale = effectiveHighVis ? 1.25 : 1.0;
      const currentHoveredTarget = hoveredTargetRef.current;
      const currentHighlightedCat = highlightedCategoryRef.current;

      // Draw vector trails (Resource Location layer)
      if (showVectorTrails && showResourceLocation !== false) {
        filteredAssets.forEach((a) => {
          if (a.category === 'wildfire') return;
          if (a.vectorTrail && a.vectorTrail.length > 1) {
            ctx.strokeStyle = a.category === 'air_tanker' ? '#38bdf8' : '#34d399';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            a.vectorTrail.forEach((pt, idx) => {
              const sp = geoToScreen(pt.lat, pt.lng);
              if (idx === 0) ctx.moveTo(sp.x, sp.y);
              else ctx.lineTo(sp.x, sp.y);
            });
            ctx.stroke();
            ctx.setLineDash([]);
          }
        });
      }

      // Draw Topography Mountain Peaks
      if (showTopography) {
        mountainPeaks.forEach((peak) => {
          const sp = geoToScreen(peak.lat, peak.lng);
          if (sp.x < -30 || sp.x > width + 30 || sp.y < -30 || sp.y > height + 30) return;

          ctx.strokeStyle = '#f59e0b';
          ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y - 8 * iconScale);
          ctx.lineTo(sp.x + 6 * iconScale, sp.y + 4 * iconScale);
          ctx.lineTo(sp.x - 6 * iconScale, sp.y + 4 * iconScale);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#cbd5e1';
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.fillText(`${peak.name} (${peak.elev})`, sp.x + 8, sp.y + 3);
        });
      }

      // Draw Victor Airway VOR Waypoint Fixes
      if (showAirways && showResourceLocation !== false) {
        airwayFixes.forEach((fix) => {
          const sp = geoToScreen(fix.lat, fix.lng);
          if (sp.x < -30 || sp.x > width + 30 || sp.y < -30 || sp.y > height + 30) return;

          ctx.strokeStyle = '#0284c7';
          ctx.fillStyle = 'rgba(2, 132, 199, 0.3)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y - 6 * iconScale);
          ctx.lineTo(sp.x + 5 * iconScale, sp.y + 4 * iconScale);
          ctx.lineTo(sp.x - 5 * iconScale, sp.y + 4 * iconScale);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#7dd3fc';
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.fillText(`${fix.id} ${fix.freq}`, sp.x + 8, sp.y + 3);
        });
      }

      // Draw Tactical Surface Winds (Wind Patterns layer)
      if (showWinds && showWindPatterns !== false) {
        windStations.forEach((ws) => {
          const sp = geoToScreen(ws.lat, ws.lng);
          if (sp.x < -30 || sp.x > width + 30 || sp.y < -30 || sp.y > height + 30) return;

          ctx.save();
          ctx.translate(sp.x, sp.y);
          const rad = ((ws.dirDeg - 90) * Math.PI) / 180;
          ctx.rotate(rad);

          const isHighWind = ws.speedKnots >= 24;
          ctx.strokeStyle = isHighWind ? '#f59e0b' : themeColors.windColor;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, 16 * iconScale);
          ctx.lineTo(0, -16 * iconScale);
          ctx.lineTo(-4 * iconScale, -10 * iconScale);
          ctx.moveTo(0, -16 * iconScale);
          ctx.lineTo(4 * iconScale, -10 * iconScale);
          ctx.stroke();

          // Barb feathers
          const barbs = Math.floor(ws.speedKnots / 10);
          for (let b = 0; b < barbs; b++) {
            ctx.beginPath();
            ctx.moveTo(0, 12 - b * 5);
            ctx.lineTo(8 * iconScale, 8 - b * 5);
            ctx.stroke();
          }

          ctx.rotate(-rad);
          ctx.fillStyle = isHighWind ? '#fbbf24' : '#7dd3fc';
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.fillText(`${ws.speedKnots}G${ws.gustKnots} KT`, 12, 4);
          ctx.restore();
        });
      }

      // Draw Main Assets (Wildfires, Aircraft, Bases)
      filteredAssets.forEach((asset) => {
        // Respect dynamic data layer toggles
        if (asset.category === 'wildfire' && showWildfireIntensity === false) return;
        if (
          (asset.category === 'air_tanker' ||
            asset.category === 'helicopter' ||
            asset.category === 'recon_lead' ||
            asset.category === 'air_base' ||
            asset.category === 'military_base') &&
          showResourceLocation === false
        ) {
          return;
        }

        const sp = geoToScreen(asset.lat, asset.lng);
        if (sp.x < -120 || sp.x > width + 120 || sp.y < -120 || sp.y > height + 120) return;

        const isSelected = selectedAssetId === asset.id;
        const isHovered = currentHoveredTarget?.id === asset.id;
        const headingRad = ((asset.heading || 0) * Math.PI) / 180;

        const isC130Asset =
          asset.modelOrType?.includes('C-130') ||
          asset.callsign?.includes('118') ||
          asset.callsign?.includes('116') ||
          asset.callsign?.includes('131') ||
          asset.name?.includes('C-130');

        const isCategoryHighlighted =
          currentHighlightedCat &&
          ((currentHighlightedCat === 'c130' && isC130Asset) ||
            (currentHighlightedCat === 'tankers' && asset.category === 'air_tanker' && !isC130Asset) ||
            (currentHighlightedCat === 'air_tanker' && asset.category === 'air_tanker') ||
            (currentHighlightedCat === 'helicopters' && asset.category === 'helicopter') ||
            (currentHighlightedCat === 'helicopter' && asset.category === 'helicopter') ||
            (currentHighlightedCat === 'wildfires' && asset.category === 'wildfire') ||
            (currentHighlightedCat === 'wildfire' && asset.category === 'wildfire') ||
            (currentHighlightedCat === 'calfire_bases' && asset.category === 'air_base') ||
            (currentHighlightedCat === 'military_bases' && asset.category === 'military_base') ||
            (currentHighlightedCat === 'recon' && asset.category === 'recon_lead'));

        ctx.save();
        ctx.translate(sp.x, sp.y);

        // Highlight ring on hovered category
        if (isCategoryHighlighted) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(0, 0, 28 * iconScale, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // ==========================================
        // A. WILDFIRE INCIDENT (NASA FIRMS FLAME)
        // ==========================================
        if (asset.category === 'wildfire') {
          // Thermal Radiance Glow Area (Wildfire Intensity Visualization)
          const radGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, (isSelected ? 32 : 24) * iconScale);
          radGrad.addColorStop(0, 'rgba(254, 240, 138, 0.85)'); // Bright yellow ember core
          radGrad.addColorStop(0.35, 'rgba(249, 115, 22, 0.45)'); // Intense orange flame plume
          radGrad.addColorStop(0.7, 'rgba(239, 68, 68, 0.25)'); // Crimson perimeter
          radGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');

          ctx.fillStyle = radGrad;
          ctx.beginPath();
          ctx.arc(0, 0, (isSelected ? 32 : 24) * iconScale, 0, Math.PI * 2);
          ctx.fill();

          // Radiant outer pulse wave
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = isSelected ? 2.2 : 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, (isSelected ? 26 : 18) * iconScale, 0, Math.PI * 2);
          ctx.stroke();

          // Second inner thermal glow ring
          ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, (isSelected ? 16 : 11) * iconScale, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Stylized Flame Diamond Core
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(0, -9 * iconScale);
          ctx.lineTo(5 * iconScale, 0);
          ctx.lineTo(0, 8 * iconScale);
          ctx.lineTo(-5 * iconScale, 0);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, 2.5 * iconScale, 0, Math.PI * 2);
          ctx.fill();

          // High-Contrast Clear Tactical Fire Tag
          ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
          ctx.strokeStyle = isSelected ? '#ef4444' : '#f97316';
          ctx.lineWidth = isSelected ? 1.6 : 1.0;
          ctx.beginPath();
          ctx.roundRect(14 * iconScale, -14 * iconScale, 120 * iconScale, 26 * iconScale, 4);
          ctx.fill();
          ctx.stroke();

          // Header
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillText(`🔥 ${asset.callsign}`, 18 * iconScale, -1 * iconScale);

          // Acreage & Containment
          ctx.fillStyle = '#fca5a5';
          ctx.font = '600 9.5px "JetBrains Mono", monospace';
          ctx.fillText(`${asset.acreage?.toLocaleString()} ac · ${asset.containmentPercent ?? 0}% cnt`, 18 * iconScale, 9 * iconScale);
        }

        // ==========================================
        // B. FIXED-WING AIR TANKERS & C-130 MAFFS
        // ==========================================
        else if (asset.category === 'air_tanker') {
          ctx.rotate(headingRad);

          // Flight vector leader line
          ctx.strokeStyle = isC130Asset ? '#f59e0b' : '#38bdf8';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(0, -14 * iconScale);
          ctx.lineTo(0, -32 * iconScale);
          ctx.stroke();
          ctx.setLineDash([]);

          // Directional arrowhead
          ctx.fillStyle = isC130Asset ? '#f59e0b' : '#38bdf8';
          ctx.beginPath();
          ctx.moveTo(0, -36 * iconScale);
          ctx.lineTo(-3.5 * iconScale, -30 * iconScale);
          ctx.lineTo(3.5 * iconScale, -30 * iconScale);
          ctx.closePath();
          ctx.fill();

          if (isC130Asset) {
            // Lockheed C-130H Hercules
            ctx.fillStyle = isSelected || isHovered ? '#ffffff' : '#f59e0b';
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 1.2;

            ctx.beginPath();
            ctx.moveTo(0, -16 * iconScale);
            ctx.lineTo(3.5 * iconScale, -4 * iconScale);
            ctx.lineTo(16 * iconScale, -3 * iconScale);
            ctx.lineTo(16 * iconScale, 2 * iconScale);
            ctx.lineTo(3.5 * iconScale, 2 * iconScale);
            ctx.lineTo(3 * iconScale, 13 * iconScale);
            ctx.lineTo(9 * iconScale, 16 * iconScale);
            ctx.lineTo(9 * iconScale, 18 * iconScale);
            ctx.lineTo(0, 16 * iconScale);
            ctx.lineTo(-9 * iconScale, 18 * iconScale);
            ctx.lineTo(-9 * iconScale, 16 * iconScale);
            ctx.lineTo(-3 * iconScale, 13 * iconScale);
            ctx.lineTo(-3.5 * iconScale, 2 * iconScale);
            ctx.lineTo(-16 * iconScale, 2 * iconScale);
            ctx.lineTo(-16 * iconScale, -3 * iconScale);
            ctx.lineTo(-3.5 * iconScale, -4 * iconScale);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 4 Turboprop Engine Nacelles
            ctx.fillStyle = '#b45309';
            [-11, -6, 6, 11].forEach((engX) => {
              ctx.fillRect((engX - 1.2) * iconScale, -5 * iconScale, 2.4 * iconScale, 6 * iconScale);
            });

            // Retardant pod beacon
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(0, 4 * iconScale, 2.5 * iconScale, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Swept-Wing Jet / Turbo Tracker Bomber (DC-10 / S-2T)
            ctx.fillStyle = isSelected || isHovered ? '#ffffff' : themeColors.tankerColor;
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 1.2;

            ctx.beginPath();
            ctx.moveTo(0, -15 * iconScale);
            ctx.lineTo(3 * iconScale, -4 * iconScale);
            ctx.lineTo(14 * iconScale, 4 * iconScale);
            ctx.lineTo(14 * iconScale, 7 * iconScale);
            ctx.lineTo(3 * iconScale, 4 * iconScale);
            ctx.lineTo(3 * iconScale, 12 * iconScale);
            ctx.lineTo(7 * iconScale, 15 * iconScale);
            ctx.lineTo(0, 14 * iconScale);
            ctx.lineTo(-7 * iconScale, 15 * iconScale);
            ctx.lineTo(-3 * iconScale, 12 * iconScale);
            ctx.lineTo(-3 * iconScale, 4 * iconScale);
            ctx.lineTo(-14 * iconScale, 7 * iconScale);
            ctx.lineTo(-14 * iconScale, 4 * iconScale);
            ctx.lineTo(-3 * iconScale, -4 * iconScale);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(0, 2 * iconScale, 2.2 * iconScale, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.rotate(-headingRad);

          // Callsign Tag Badge
          ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
          ctx.strokeStyle = isSelected ? '#38bdf8' : isC130Asset ? '#f59e0b' : '#0284c7';
          ctx.lineWidth = isSelected ? 1.6 : 1.0;
          ctx.beginPath();
          ctx.roundRect(14 * iconScale, -14 * iconScale, (isC130Asset ? 104 : 96) * iconScale, 26 * iconScale, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isC130Asset ? '#fbbf24' : '#38bdf8';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillText(isC130Asset ? `🛩️ ${asset.callsign.replace('TANKER-', 'T-')}` : `✈️ ${asset.callsign}`, 18 * iconScale, -1 * iconScale);

          if (asset.altitudeFt) {
            ctx.fillStyle = '#94a3b8';
            ctx.font = '600 9px "JetBrains Mono", monospace';
            ctx.fillText(`${(asset.altitudeFt / 1000).toFixed(1)}k' · ${asset.speedKnots}kt`, 18 * iconScale, 9 * iconScale);
          }
        }

        // ==========================================
        // C. HELITACK / FIREHAWK COPTERS
        // ==========================================
        else if (asset.category === 'helicopter') {
          ctx.rotate(headingRad);

          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 1.2;
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          ctx.moveTo(0, -10 * iconScale);
          ctx.lineTo(0, -22 * iconScale);
          ctx.stroke();
          ctx.setLineDash([]);

          // Spinning 4-Blade Rotor Disc
          ctx.strokeStyle = '#6ee7b7';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(0, 0, 14 * iconScale, 0, Math.PI * 2);
          ctx.stroke();

          const bladeAngle = currentSweepAngle * 4;
          for (let b = 0; b < 4; b++) {
            const a = bladeAngle + (b * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * 14 * iconScale, Math.sin(a) * 14 * iconScale);
            ctx.stroke();
          }

          // Fuselage & Tail Boom
          ctx.fillStyle = isSelected || isHovered ? '#ffffff' : themeColors.heliColor;
          ctx.strokeStyle = '#059669';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(0, 0, 4 * iconScale, 9 * iconScale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, 9 * iconScale);
          ctx.lineTo(0, 18 * iconScale);
          ctx.moveTo(-4 * iconScale, 18 * iconScale);
          ctx.lineTo(4 * iconScale, 18 * iconScale);
          ctx.stroke();

          ctx.rotate(-headingRad);

          ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
          ctx.strokeStyle = isSelected ? '#34d399' : '#059669';
          ctx.lineWidth = isSelected ? 1.6 : 1.0;
          ctx.beginPath();
          ctx.roundRect(14 * iconScale, -14 * iconScale, 94 * iconScale, 26 * iconScale, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#34d399';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillText(`🚁 ${asset.callsign}`, 18 * iconScale, -1 * iconScale);

          if (asset.altitudeFt) {
            ctx.fillStyle = '#94a3b8';
            ctx.font = '600 9px "JetBrains Mono", monospace';
            ctx.fillText(`${(asset.altitudeFt / 1000).toFixed(1)}k' · ${asset.speedKnots}kt`, 18 * iconScale, 9 * iconScale);
          }
        }

        // ==========================================
        // D. CAL FIRE AIRBASES & MILITARY BASES
        // ==========================================
        else if (
          (asset.category === 'air_base' && showAirBases) ||
          (asset.category === 'military_base' && showMilitaryBases)
        ) {
          const isMil = asset.category === 'military_base';

          ctx.strokeStyle = isMil ? '#38bdf8' : '#f97316';
          ctx.lineWidth = 2.4 * iconScale;
          ctx.beginPath();
          ctx.moveTo(-10 * iconScale, 0);
          ctx.lineTo(10 * iconScale, 0);
          ctx.moveTo(0, -7 * iconScale);
          ctx.lineTo(0, 7 * iconScale);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, 3 * iconScale, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
          ctx.strokeStyle = isSelected ? '#ffffff' : isMil ? '#0284c7' : '#ea580c';
          ctx.lineWidth = isSelected ? 1.6 : 1.0;
          ctx.beginPath();
          ctx.roundRect(14 * iconScale, -12 * iconScale, (isMil ? 88 : 82) * iconScale, 22 * iconScale, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isMil ? '#7dd3fc' : '#fb923c';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.fillText(`${isMil ? '🛡️' : '🛫'} [${asset.callsign}]`, 18 * iconScale, 2 * iconScale);
        }

        // ==========================================
        // E. RECON & LEAD PLANES
        // ==========================================
        else if (asset.category === 'recon_lead') {
          ctx.rotate(headingRad);
          ctx.fillStyle = isSelected || isHovered ? '#ffffff' : '#0284c7';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, -11 * iconScale);
          ctx.lineTo(7 * iconScale, 0);
          ctx.lineTo(0, 11 * iconScale);
          ctx.lineTo(-7 * iconScale, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.rotate(-headingRad);

          ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.roundRect(14 * iconScale, -11 * iconScale, 84 * iconScale, 22 * iconScale, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#38bdf8';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.fillText(`🎯 ${asset.callsign}`, 18 * iconScale, 3 * iconScale);
        }

        // Selection Reticle [ ⌖ ]
        if (isSelected || isHovered) {
          const r = (effectiveHighVis ? 24 : 20) * iconScale;
          const b = 6 * iconScale;
          ctx.strokeStyle = isSelected ? '#38bdf8' : 'rgba(56, 189, 248, 0.7)';
          ctx.lineWidth = 2.0;

          ctx.beginPath();
          ctx.moveTo(-r, -r + b);
          ctx.lineTo(-r, -r);
          ctx.lineTo(-r + b, -r);
          ctx.moveTo(r - b, -r);
          ctx.lineTo(r, -r);
          ctx.lineTo(r, -r + b);
          ctx.moveTo(r, r - b);
          ctx.lineTo(r, r);
          ctx.lineTo(r - b, r);
          ctx.moveTo(-r + b, r);
          ctx.lineTo(-r, r);
          ctx.lineTo(-r, r - b);
          ctx.stroke();
        }

        ctx.restore();
      });

      // 12. Tactical Geodetic Scale Bar in Corner
      ctx.save();
      const scaleX1 = 20;
      const scaleY1 = height - 25;
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(scaleX1, scaleY1);
      ctx.lineTo(scaleX1 + 80, scaleY1);
      ctx.moveTo(scaleX1, scaleY1 - 4);
      ctx.lineTo(scaleX1, scaleY1 + 4);
      ctx.moveTo(scaleX1 + 40, scaleY1 - 2);
      ctx.lineTo(scaleX1 + 40, scaleY1 + 2);
      ctx.moveTo(scaleX1 + 80, scaleY1 - 4);
      ctx.lineTo(scaleX1 + 80, scaleY1 + 4);
      ctx.stroke();

      ctx.fillStyle = '#7dd3fc';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillText('0       50 NM      100 NM', scaleX1, scaleY1 - 6);
      ctx.restore();

      ctx.restore();

      animationFrameIdRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      isRunning = false;
      cancelAnimationFrame(animationFrameIdRef.current);
    };
  }, [
    sectorViewBox,
    themeColors,
    filteredAssets,
    selectedAssetId,
    isSweepActive,
    sweepSpeed,
    showVectorTrails,
    showTFRZones,
    showTopography,
    showAirways,
    showWinds,
    showClassBAirspace,
    showRetardantDrops,
    showWildfireIntensity,
    showWindPatterns,
    showResourceLocation,
    highDensityMode,
    surgeMarkers,
    showAirBases,
    showMilitaryBases,
    airwayFixes,
    mountainPeaks,
    windStations,
    effectiveHighVis,
  ]);

  // SVG Tooltip Coordinate calculations
  const tooltipCoords = useMemo(() => {
    if (!hoveredTarget || !hoveredTarget.screenPos) return null;
    const container = containerRef.current;
    const containerW = container?.clientWidth || 800;
    const containerH = container?.clientHeight || 600;

    const tx = hoveredTarget.screenPos.x;
    const ty = hoveredTarget.screenPos.y;

    const cardW = 320;
    const isWildfire = hoveredTarget.category === 'wildfire';
    const isBase = hoveredTarget.category === 'air_base' || hoveredTarget.category === 'military_base';
    const cardH = isWildfire ? 220 : isBase ? 195 : 235;

    // Flip horizontally if close to right edge
    const placeRight = tx + cardW + 35 < containerW;
    const cx = placeRight ? tx + 35 : tx - cardW - 35;

    // Flip vertically if close to bottom
    const cy = Math.max(15, Math.min(containerH - cardH - 15, ty - 65));

    // Leader line anchor point
    const leaderAnchorX = placeRight ? cx : cx + cardW;
    const leaderAnchorY = cy + 24;
    const midX = placeRight ? tx + 18 : tx - 18;

    return { tx, ty, cx, cy, cardW, cardH, leaderAnchorX, leaderAnchorY, midX, isWildfire, isBase };
  }, [hoveredTarget]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full select-none overflow-hidden ${isDragging ? 'cursor-grabbing' : 'cursor-crosshair'}`}
    >
      {/* High-Performance HiDPI Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        onClick={handleCanvasClick}
        onMouseLeave={() => {
          setIsDragging(false);
          setHoveredTarget(null);
        }}
        className="w-full h-full min-h-[560px] block"
      />

      {/* Modern Tactical Quick-Zoom & High-Vis HUD Controls */}
      <div className="absolute top-14 right-4 z-30 flex flex-col items-end gap-1.5 font-mono">
        <div className="flex items-center gap-1.5 bg-slate-950/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-800 shadow-2xl text-[11px]">
          <button
            onClick={(e) => {
              e.stopPropagation();
              updateZoom(+(zoomScale * 1.3).toFixed(2));
              onPlayBeep?.(980, 'sine', 0.03);
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-900 hover:bg-cyan-950 border border-slate-700 hover:border-cyan-500 text-slate-100 hover:text-cyan-300 font-bold text-sm transition-all cursor-pointer shadow-sm"
            title="Zoom In (Scroll Up)"
          >
            +
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              updateZoom(+(zoomScale / 1.3).toFixed(2));
              onPlayBeep?.(750, 'sine', 0.03);
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-900 hover:bg-cyan-950 border border-slate-700 hover:border-cyan-500 text-slate-100 hover:text-cyan-300 font-bold text-sm transition-all cursor-pointer shadow-sm"
            title="Zoom Out (Scroll Down)"
          >
            -
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              updateZoom(1.0);
              setPanOffset({ x: 0, y: 0 });
              onPlayBeep?.(650, 'sine', 0.03);
            }}
            className="px-2.5 h-8 flex items-center justify-center rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-bold text-[10px] transition-all cursor-pointer uppercase shadow-sm"
            title="Reset Zoom & Pan"
          >
            {Math.round(zoomScale * 100)}%
          </button>

          <span className="w-px h-5 bg-slate-800 mx-0.5" />

          {/* High-Vis Large Icons Toggle */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onToggleHighVisIcons) {
                onToggleHighVisIcons();
              } else {
                setLocalHighVis((prev) => !prev);
              }
              onPlayBeep?.(850, 'sine', 0.04);
            }}
            className={`px-2.5 h-8 flex items-center gap-1.5 rounded-lg border text-[10px] font-bold uppercase transition-all cursor-pointer shadow-sm ${
              effectiveHighVis
                ? 'bg-cyan-950 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400/40'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
            }`}
            title="Toggle High-Visibility Large Icons for maximum readability"
          >
            <span>ICONS: {effectiveHighVis ? 'LARGE' : 'STD'}</span>
          </button>
        </div>

        <div className="text-[9px] text-slate-400 bg-slate-950/80 backdrop-blur-sm px-2.5 py-1 rounded-md border border-slate-800/80 pointer-events-none shadow-sm">
          SCROLL WHEEL TO ZOOM · DRAG TO PAN
        </div>
      </div>

      {/* ======================================================== */}
      {/* INTERACTIVE SVG-BASED TACTICAL TELEMETRY TOOLTIP OVERLAY */}
      {/* ======================================================== */}
      {hoveredTarget && tooltipCoords && (
        <svg
          className="absolute inset-0 pointer-events-none w-full h-full z-40 overflow-visible"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <filter id="svgTooltipGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#000000" floodOpacity="0.9" />
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#06b6d4" floodOpacity="0.4" />
            </filter>
            <linearGradient id="tooltipHeaderGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#082f49" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#0c192d" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0.75" />
            </linearGradient>
            <linearGradient id="fuelBarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
            <linearGradient id="retardantBarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
            <linearGradient id="fireBarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>

          {/* 1. Precision Target Reticle Over Asset Icon */}
          <g>
            <circle
              cx={tooltipCoords.tx}
              cy={tooltipCoords.ty}
              r={24}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.6"
              strokeDasharray="5 3"
              opacity="0.9"
            />
            <circle cx={tooltipCoords.tx} cy={tooltipCoords.ty} r={3.5} fill="#ffffff" />
            {/* Crosshair ticks */}
            <line x1={tooltipCoords.tx - 30} y1={tooltipCoords.ty} x2={tooltipCoords.tx - 18} y2={tooltipCoords.ty} stroke="#38bdf8" strokeWidth="1.5" />
            <line x1={tooltipCoords.tx + 18} y1={tooltipCoords.ty} x2={tooltipCoords.tx + 30} y2={tooltipCoords.ty} stroke="#38bdf8" strokeWidth="1.5" />
            <line x1={tooltipCoords.tx} y1={tooltipCoords.ty - 30} x2={tooltipCoords.tx} y2={tooltipCoords.ty - 18} stroke="#38bdf8" strokeWidth="1.5" />
            <line x1={tooltipCoords.tx} y1={tooltipCoords.ty + 18} x2={tooltipCoords.tx} y2={tooltipCoords.ty + 30} stroke="#38bdf8" strokeWidth="1.5" />
          </g>

          {/* 2. Angled Dynamic Vector Leader Line */}
          <polyline
            points={`${tooltipCoords.tx},${tooltipCoords.ty} ${tooltipCoords.midX},${tooltipCoords.leaderAnchorY} ${tooltipCoords.leaderAnchorX},${tooltipCoords.leaderAnchorY}`}
            stroke="#38bdf8"
            strokeWidth="1.6"
            strokeDasharray="4 2"
            fill="none"
            opacity="0.85"
          />

          {/* 3. Main SVG Summary Box Card */}
          <g filter="url(#svgTooltipGlow)">
            {/* Card Background Container */}
            <rect
              x={tooltipCoords.cx}
              y={tooltipCoords.cy}
              width={tooltipCoords.cardW}
              height={tooltipCoords.cardH}
              rx={10}
              fill="rgba(3, 8, 22, 0.97)"
              stroke="#0ea5e9"
              strokeWidth="1.6"
            />

            {/* Header Banner */}
            <rect
              x={tooltipCoords.cx}
              y={tooltipCoords.cy}
              width={tooltipCoords.cardW}
              height={38}
              rx={10}
              fill="url(#tooltipHeaderGrad)"
              stroke="#0369a1"
              strokeWidth="0.8"
            />

            {/* Header Title (Symbol + Name) */}
            <text
              x={tooltipCoords.cx + 14}
              y={tooltipCoords.cy + 24}
              fill="#ffffff"
              fontWeight="bold"
              fontSize="12.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {hoveredTarget.iconSymbol} {hoveredTarget.name}
            </text>

            {/* Status Pill Badge */}
            {hoveredTarget.status && (
              <g>
                <rect
                  x={tooltipCoords.cx + tooltipCoords.cardW - 95}
                  y={tooltipCoords.cy + 8}
                  width="85"
                  height="22"
                  rx="4"
                  fill={
                    hoveredTarget.status === 'Retardant Drop' || hoveredTarget.status === 'Active Burn'
                      ? 'rgba(127, 29, 29, 0.85)'
                      : 'rgba(6, 78, 59, 0.85)'
                  }
                  stroke={
                    hoveredTarget.status === 'Retardant Drop' || hoveredTarget.status === 'Active Burn'
                      ? '#ef4444'
                      : '#10b981'
                  }
                  strokeWidth="1"
                />
                <circle
                  cx={tooltipCoords.cx + tooltipCoords.cardW - 86}
                  cy={tooltipCoords.cy + 19}
                  r={3}
                  fill={
                    hoveredTarget.status === 'Retardant Drop' || hoveredTarget.status === 'Active Burn'
                      ? '#f87171'
                      : '#4ade80'
                  }
                />
                <text
                  x={tooltipCoords.cx + tooltipCoords.cardW - 48}
                  y={tooltipCoords.cy + 22.5}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontWeight="bold"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {hoveredTarget.status.toUpperCase()}
                </text>
              </g>
            )}

            {/* ================================================= */}
            {/* A. AIRCRAFT LIVE TELEMETRY METERS (Tankers, Heli, C-130) */}
            {/* ================================================= */}
            {!tooltipCoords.isWildfire && !tooltipCoords.isBase && (
              <g>
                {/* 1. Live Fuel Level Meter */}
                <text
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 55}
                  fill="#94a3b8"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="JetBrains Mono, monospace"
                >
                  LIVE FUEL LEVEL &amp; ENDURANCE:
                </text>
                {/* Track */}
                <rect
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 61}
                  width="185"
                  height="9"
                  rx="4.5"
                  fill="#0f172a"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />
                {/* Active Bar */}
                <rect
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 61}
                  width={Math.max(6, 185 * ((hoveredTarget.fuelPct || 75) / 100))}
                  height="9"
                  rx="4.5"
                  fill={
                    (hoveredTarget.fuelPct || 75) < 30
                      ? '#ef4444'
                      : (hoveredTarget.fuelPct || 75) < 55
                      ? '#f59e0b'
                      : 'url(#fuelBarGrad)'
                  }
                />
                {/* Numeric readout */}
                <text
                  x={tooltipCoords.cx + 208}
                  y={tooltipCoords.cy + 69}
                  fill="#38bdf8"
                  fontWeight="bold"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {hoveredTarget.fuelPct || 75}% ({(hoveredTarget.fuelGal || 3200).toLocaleString()} Gal)
                </text>

                {/* 2. Altitude & Airspeed Readout */}
                <text
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 89}
                  fill="#94a3b8"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="JetBrains Mono, monospace"
                >
                  ALTITUDE / AIRSPEED / HEADING:
                </text>
                <text
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 104}
                  fill="#ffffff"
                  fontWeight="bold"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {(hoveredTarget.altitudeFt || 4200).toLocaleString()}' MSL · {hoveredTarget.speedKnots || 220} kts
                </text>
                <text
                  x={tooltipCoords.cx + 215}
                  y={tooltipCoords.cy + 104}
                  fill="#fbbf24"
                  fontWeight="bold"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  HDG {hoveredTarget.heading || 45}°
                </text>

                {/* 3. Retardant Payload Capacity */}
                <text
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 125}
                  fill="#94a3b8"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="JetBrains Mono, monospace"
                >
                  RETARDANT CAPACITY (PHOS-CHEK):
                </text>
                <rect
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 131}
                  width="185"
                  height="9"
                  rx="4.5"
                  fill="#0f172a"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />
                <rect
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 131}
                  width={Math.max(
                    6,
                    185 * ((hoveredTarget.retardantGal || 1200) / (hoveredTarget.retardantCapacityGal || 1200))
                  )}
                  height="9"
                  rx="4.5"
                  fill="url(#retardantBarGrad)"
                />
                <text
                  x={tooltipCoords.cx + 208}
                  y={tooltipCoords.cy + 139}
                  fill="#fb923c"
                  fontWeight="bold"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {(hoveredTarget.retardantGal || 1200).toLocaleString()} Gal
                </text>

                {/* 4. Assigned Mission & Operational Base */}
                <rect
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 152}
                  width={tooltipCoords.cardW - 28}
                  height="44"
                  rx="5"
                  fill="rgba(15, 23, 42, 0.75)"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />
                <text
                  x={tooltipCoords.cx + 20}
                  y={tooltipCoords.cy + 167}
                  fill="#38bdf8"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="JetBrains Mono, monospace"
                >
                  ASSIGNED SECTOR &amp; HOME BASE:
                </text>
                <text
                  x={tooltipCoords.cx + 20}
                  y={tooltipCoords.cy + 184}
                  fill="#e2e8f0"
                  fontSize="9.5"
                  fontFamily="system-ui, sans-serif"
                >
                  {hoveredTarget.assignedIncident || hoveredTarget.baseLocation || 'California Statewide Ops'}
                </text>
              </g>
            )}

            {/* ================================================= */}
            {/* B. WILDFIRE INCIDENT LIVE INTENSITY TELEMETRY     */}
            {/* ================================================= */}
            {tooltipCoords.isWildfire && (
              <g>
                {/* 1. Fire Radiative Power (MW) */}
                <text
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 55}
                  fill="#94a3b8"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="JetBrains Mono, monospace"
                >
                  FIRE RADIATIVE POWER (NASA FIRMS):
                </text>
                <rect
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 61}
                  width="185"
                  height="9"
                  rx="4.5"
                  fill="#0f172a"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />
                <rect
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 61}
                  width={Math.min(185, Math.max(6, 185 * ((hoveredTarget.fireRadiativePowerMW || 50) / 200)))}
                  height="9"
                  rx="4.5"
                  fill="url(#fireBarGrad)"
                />
                <text
                  x={tooltipCoords.cx + 208}
                  y={tooltipCoords.cy + 69}
                  fill="#f87171"
                  fontWeight="bold"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {hoveredTarget.fireRadiativePowerMW || 45.2} MW
                </text>

                {/* 2. Burn Area & Containment Status */}
                <text
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 89}
                  fill="#94a3b8"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="JetBrains Mono, monospace"
                >
                  BURN ACREAGE &amp; CONTAINMENT:
                </text>
                <text
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 104}
                  fill="#ffffff"
                  fontWeight="bold"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {(hoveredTarget.acres || 1840).toLocaleString()} Acres
                </text>
                <text
                  x={tooltipCoords.cx + 180}
                  y={tooltipCoords.cy + 104}
                  fill="#34d399"
                  fontWeight="bold"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {hoveredTarget.containmentPct || 35}% Contained
                </text>

                {/* 3. Flame Length & Spread Rate */}
                <rect
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 118}
                  width={tooltipCoords.cardW - 28}
                  height="54"
                  rx="5"
                  fill="rgba(15, 23, 42, 0.75)"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />
                <text
                  x={tooltipCoords.cx + 20}
                  y={tooltipCoords.cy + 133}
                  fill="#fca5a5"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="JetBrains Mono, monospace"
                >
                  INTENSITY: FLAME {hoveredTarget.flameLengthFt || '12-25 ft'} · SPREAD {hoveredTarget.spreadRateChPerHour || 24} CH/HR
                </text>
                <text
                  x={tooltipCoords.cx + 20}
                  y={tooltipCoords.cy + 149}
                  fill="#cbd5e1"
                  fontSize="9.5"
                  fontFamily="system-ui, sans-serif"
                >
                  Threat Level: HIGH · Air Support: Tanker 96, Copter 102
                </text>
                <text
                  x={tooltipCoords.cx + 20}
                  y={tooltipCoords.cy + 164}
                  fill="#94a3b8"
                  fontSize="9"
                  fontFamily="system-ui, sans-serif"
                >
                  Humboldt - Del Norte Unit (HUU) Initial Attack Zone
                </text>
              </g>
            )}

            {/* ================================================= */}
            {/* C. AIRBASE / MILITARY AIRFIELD SUMMARY             */}
            {/* ================================================= */}
            {tooltipCoords.isBase && (
              <g>
                <text
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 55}
                  fill="#94a3b8"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="JetBrains Mono, monospace"
                >
                  PHOS-CHEK RETARDANT STAGING ON DECK:
                </text>
                <rect
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 61}
                  width="185"
                  height="9"
                  rx="4.5"
                  fill="#0f172a"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />
                <rect
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 61}
                  width={Math.max(
                    6,
                    185 * ((hoveredTarget.retardantGal || 120000) / (hoveredTarget.retardantCapacityGal || 150000))
                  )}
                  height="9"
                  rx="4.5"
                  fill="url(#retardantBarGrad)"
                />
                <text
                  x={tooltipCoords.cx + 208}
                  y={tooltipCoords.cy + 69}
                  fill="#fb923c"
                  fontWeight="bold"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {(hoveredTarget.retardantGal || 120000).toLocaleString()} Gal
                </text>

                <rect
                  x={tooltipCoords.cx + 14}
                  y={tooltipCoords.cy + 86}
                  width={tooltipCoords.cardW - 28}
                  height="50"
                  rx="5"
                  fill="rgba(15, 23, 42, 0.75)"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />
                <text
                  x={tooltipCoords.cx + 20}
                  y={tooltipCoords.cy + 102}
                  fill="#38bdf8"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="JetBrains Mono, monospace"
                >
                  OPERATIONAL CAPABILITIES &amp; SLA:
                </text>
                <text
                  x={tooltipCoords.cx + 20}
                  y={tooltipCoords.cy + 118}
                  fill="#e2e8f0"
                  fontSize="9.5"
                  fontFamily="system-ui, sans-serif"
                >
                  Fast-turnaround loading pits · Aviation turbine fuel · &lt;15m turnaround SLA
                </text>
              </g>
            )}

            {/* Bottom Target Lock Action Prompt */}
            <text
              x={tooltipCoords.cx + tooltipCoords.cardW / 2}
              y={tooltipCoords.cy + tooltipCoords.cardH - 12}
              textAnchor="middle"
              fill="#06b6d4"
              fontSize="8.5"
              fontWeight="bold"
              fontFamily="JetBrains Mono, monospace"
            >
              [CLICK TARGET TO LOCK TELEMETRY &amp; FLIGHT DOSSIER]
            </text>
          </g>
        </svg>
      )}
    </div>
  );
};
