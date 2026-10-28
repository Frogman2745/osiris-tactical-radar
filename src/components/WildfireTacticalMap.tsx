import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  Plane,
  Radio,
  Crosshair,
  Compass,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Layers,
  Shield,
  Activity,
  Wind,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Clock,
  Calendar,
  Maximize2,
  Filter,
  Sparkles,
  ChevronRight,
  Info,
  Gauge,
  Volume2,
  VolumeX,
  Pause,
  Play,
  Navigation,
  ExternalLink,
  ShieldAlert,
  X,
  Eye,
  Target
} from 'lucide-react';
import { useLiveWildfire } from '../context/LiveWildfireContext';
import { ActiveWildfire, IncidentResource } from '../types/wildfire';
import { CALIFORNIA_DISTRICTS } from './D3CaliforniaDistrictMap';

// Tactical California Operational Regions for Quick-Jump Views
export interface TacticalSector {
  id: string;
  name: string;
  shortLabel: string;
  centerLng: number;
  centerLat: number;
  scale: number;
  description: string;
}

export const TACTICAL_SECTORS: TacticalSector[] = [
  {
    id: 'statewide',
    name: 'State of California (Statewide View)',
    shortLabel: 'STATEWIDE',
    centerLng: -119.4179,
    centerLat: 37.15,
    scale: 2750,
    description: 'Complete California Interagency Fire Defense Corridor',
  },
  {
    id: 'huu-coastal',
    name: 'CAL FIRE HUU (Humboldt - Del Norte Unit)',
    shortLabel: 'HUU COASTAL',
    centerLng: -124.05,
    centerLat: 40.65,
    scale: 6800,
    description: 'CAL FIRE HUU HQ Fortuna · Rohnerville Air Base (FOT) & Kneeland Helitack (O19)',
  },
  {
    id: 'norcal',
    name: 'North Ops (Cascade / Shasta / Dixie / Tahoe)',
    shortLabel: 'NORTH OPS',
    centerLng: -121.8,
    centerLat: 40.2,
    scale: 4800,
    description: 'Northern California Operations Center (Redding / MCC)',
  },
  {
    id: 'central',
    name: 'Central Sierra & San Joaquin Valley',
    shortLabel: 'CENTRAL SIERRA',
    centerLng: -120.2,
    centerLat: 37.5,
    scale: 4800,
    description: 'Central California Mother Lode & High Sierra (FAT / PRB)',
  },
  {
    id: 'socal',
    name: 'South Ops (Angeles / San Bernardino / San Jacinto)',
    shortLabel: 'SOUTH OPS',
    centerLng: -117.8,
    centerLat: 34.2,
    scale: 5200,
    description: 'Southern California Operations Center (Fox Field / SBD / RNM)',
  },
];

// Simplified California Coastline and Operational County Contours (GeoJSON Compatible [lng, lat])
const CALIFORNIA_BORDER_FEATURE = {
  type: 'Feature' as const,
  properties: { name: 'California Tactical AO' },
  geometry: {
    type: 'Polygon' as const,
    coordinates: [[
      [-124.21, 42.00],
      [-120.00, 42.00],
      [-120.00, 39.00],
      [-114.65, 35.00],
      [-114.72, 32.75],
      [-117.12, 32.53],
      [-117.24, 32.67],
      [-117.71, 33.46],
      [-118.40, 33.74],
      [-119.52, 34.40],
      [-120.47, 34.45],
      [-120.90, 35.25],
      [-121.90, 36.31],
      [-122.51, 37.78],
      [-123.06, 38.31],
      [-123.74, 38.95],
      [-124.07, 40.02],
      [-124.41, 40.44],
      [-124.23, 40.76],
      [-124.25, 41.78],
      [-124.21, 42.00],
    ]],
  },
};

// Tactical Flight & Command Base Hotspots (Complete CAL FIRE Air Attack & Helitack Base Matrix)
export const TACTICAL_AIR_BASES = [
  // --- NORTH OPS CAL FIRE AIR ATTACK & HELITACK BASES ---
  {
    id: 'FOT',
    name: 'Rohnerville Air Base (HUU)',
    lat: 40.552,
    lng: -124.141,
    type: 'CAL FIRE Airtanker Base',
    unit: 'CAL FIRE Humboldt - Del Norte Unit (HUU)',
    hq: 'Fortuna, CA (Humboldt County)',
    elevation: '394 ft',
    runway: '4,005 ft',
    aircraft: 'S-2T Airtankers (T-96, T-95), OV-10A (AA-120)',
  },
  {
    id: 'O19',
    name: 'Kneeland Helitack Base (HUU)',
    lat: 40.718,
    lng: -123.957,
    type: 'CAL FIRE Helitack Base',
    unit: 'CAL FIRE Humboldt - Del Norte Unit (HUU)',
    hq: 'Fortuna, CA (Humboldt County)',
    elevation: '2,737 ft',
    runway: 'Mountain Ridge Helipad (2,244 ft)',
    aircraft: 'S-70M Firehawk (Copter 102), Helitack Crew 9102',
  },
  {
    id: 'RDD',
    name: 'Redding Air Attack Base',
    lat: 40.509,
    lng: -122.293,
    type: 'CAL FIRE / USFS Lead Base',
    unit: 'Shasta-Trinity Unit (SHU)',
    hq: 'Redding, CA',
    elevation: '504 ft',
    runway: '7,003 ft',
    aircraft: 'S-2T, OV-10A, King Air 200',
  },
  {
    id: 'CIC',
    name: 'Chico Air Attack Base',
    lat: 39.795,
    lng: -121.858,
    type: 'CAL FIRE Airtanker Base',
    unit: 'Butte Unit (BTU)',
    hq: 'Chico, CA',
    elevation: '238 ft',
    runway: '6,724 ft',
    aircraft: 'MD-87 LAT, S-2T, OV-10A',
  },
  {
    id: 'SIY',
    name: 'Siskiyou County Air Attack Base',
    lat: 41.781,
    lng: -122.468,
    type: 'CAL FIRE / USFS Airtanker Base',
    unit: 'Siskiyou Unit (SKU)',
    hq: 'Montague / Yreka, CA',
    elevation: '2,636 ft',
    runway: '7,360 ft',
    aircraft: 'MD-87, BAe-146, OV-10A',
  },
  {
    id: 'O05',
    name: 'Chester Air Attack Base (Lake Almanor)',
    lat: 40.301,
    lng: -121.238,
    type: 'CAL FIRE / USFS Airtanker Base',
    unit: 'Lassen-Modoc Unit (LMU)',
    hq: 'Chester, CA',
    elevation: '4,534 ft',
    runway: '5,000 ft',
    aircraft: 'S-2T Airtanker, King Air 200',
  },
  {
    id: 'GOO',
    name: 'Grass Valley Air Attack Base',
    lat: 39.224,
    lng: -121.003,
    type: 'CAL FIRE Airtanker Base',
    unit: 'Nevada-Yuba-Placer Unit (NEU)',
    hq: 'Grass Valley, CA',
    elevation: '3,151 ft',
    runway: '4,350 ft',
    aircraft: 'S-2T Airtankers, OV-10A Bronco',
  },
  {
    id: 'MCC',
    name: 'McClellan Tanker Base (VLAT Hub)',
    lat: 38.667,
    lng: -121.400,
    type: 'VLAT Primary Heavy Base',
    unit: 'North Ops Logistics Hub',
    hq: 'Sacramento, CA',
    elevation: '75 ft',
    runway: '10,600 ft',
    aircraft: 'DC-10 VLAT, C-130H MAFFS II, MD-87',
  },
  {
    id: 'STS',
    name: 'Sonoma Air Attack Base (Santa Rosa)',
    lat: 38.510,
    lng: -122.813,
    type: 'CAL FIRE Airtanker Base',
    unit: 'Sonoma-Lake-Napa Unit (LNU)',
    hq: 'Santa Rosa, CA',
    elevation: '125 ft',
    runway: '6,000 ft',
    aircraft: 'S-2T Airtankers, S-70i Firehawk',
  },
  {
    id: 'UKI',
    name: 'Ukiah Air Attack Base',
    lat: 39.126,
    lng: -123.201,
    type: 'CAL FIRE Airtanker Base',
    unit: 'Mendocino Unit (MEU)',
    hq: 'Ukiah, CA',
    elevation: '615 ft',
    runway: '4,415 ft',
    aircraft: 'S-2T Airtankers, OV-10A Bronco',
  },
  {
    id: 'BOG',
    name: 'Boggs Mountain Helitack Base',
    lat: 38.825,
    lng: -122.783,
    type: 'CAL FIRE Helitack Base',
    unit: 'Sonoma-Lake-Napa Unit (LNU)',
    hq: 'Cobb Mountain, CA',
    elevation: '2,800 ft',
    runway: 'Helipad Alpha / Beta',
    aircraft: 'S-70i Firehawk (Copter 106), Crew 9104',
  },
  {
    id: 'VINA',
    name: 'Vina Helitack Base',
    lat: 39.928,
    lng: -122.049,
    type: 'CAL FIRE Helitack Base',
    unit: 'Tehama-Glenn Unit (TGU)',
    hq: 'Vina, CA',
    elevation: '210 ft',
    runway: 'Forward Deployment Helipad',
    aircraft: 'Bell 205A++ Super Huey (Copter 205), Crew 9',
  },
  {
    id: 'BBR',
    name: 'Bieber Helitack Base',
    lat: 41.118,
    lng: -121.144,
    type: 'CAL FIRE Helitack Base',
    unit: 'Lassen-Modoc Unit (LMU)',
    hq: 'Bieber, CA',
    elevation: '4,180 ft',
    runway: 'Intermountain Plateau Helipad',
    aircraft: 'Bell 205A++ Super Huey (Copter 202), Crew 2',
  },
  {
    id: 'HWD',
    name: 'Howard Forest Helitack Base',
    lat: 39.349,
    lng: -123.325,
    type: 'CAL FIRE Helitack Base',
    unit: 'Mendocino Unit (MEU)',
    hq: 'Willits, CA',
    elevation: '1,980 ft',
    runway: 'Ridge Departure Helipad',
    aircraft: 'S-70i Firehawk (Copter 101), Crew 1',
  },
  {
    id: 'ALMA',
    name: 'Alma Helitack Base',
    lat: 37.172,
    lng: -121.983,
    type: 'CAL FIRE Helitack Base',
    unit: 'Santa Clara Unit (SCU)',
    hq: 'Los Gatos, CA',
    elevation: '850 ft',
    runway: 'Santa Cruz Mountains Helipad',
    aircraft: 'S-70i Firehawk (Copter 105), Crew 4',
  },
  {
    id: 'O22',
    name: 'Columbia Air Attack & Helitack Base',
    lat: 38.031,
    lng: -120.414,
    type: 'CAL FIRE Airtanker & Helitack',
    unit: 'Tuolumne-Calaveras Unit (TCU)',
    hq: 'Columbia, CA',
    elevation: '2,118 ft',
    runway: '4,673 ft',
    aircraft: 'S-2T Airtankers (T-82, T-83), S-70i (Copter 404)',
  },

  // --- SOUTH OPS CAL FIRE AIR ATTACK & HELITACK BASES ---
  {
    id: 'FAT',
    name: 'Fresno Yosemite Air Attack Base',
    lat: 36.776,
    lng: -119.718,
    type: 'CAL FIRE / USFS Base',
    unit: 'Fresno-Kings Unit (FKU)',
    hq: 'Fresno, CA',
    elevation: '336 ft',
    runway: '9,539 ft',
    aircraft: 'CH-47D Chinook, MD-87, OV-10A',
  },
  {
    id: 'PRB',
    name: 'Paso Robles Air Attack Base',
    lat: 35.672,
    lng: -120.627,
    type: 'CAL FIRE Airtanker Base',
    unit: 'San Luis Obispo Unit (SLU)',
    hq: 'Paso Robles, CA',
    elevation: '840 ft',
    runway: '6,009 ft',
    aircraft: 'S-2T Airtankers (T-94), OV-10A Bronco',
  },
  {
    id: 'CVH',
    name: 'Hollister Air Attack Base',
    lat: 36.888,
    lng: -121.411,
    type: 'CAL FIRE Airtanker Base',
    unit: 'San Benito-Monterey Unit (BEU)',
    hq: 'Hollister, CA',
    elevation: '230 ft',
    runway: '6,350 ft',
    aircraft: 'S-2T Airtankers (T-74), OV-10A (AA-460)',
  },
  {
    id: 'PTV',
    name: 'Porterville Air Attack Base',
    lat: 35.975,
    lng: -119.063,
    type: 'CAL FIRE / USFS Airtanker Base',
    unit: 'Tulare Unit (TGU)',
    hq: 'Porterville, CA',
    elevation: '442 ft',
    runway: '6,000 ft',
    aircraft: 'S-2T Airtankers (T-76), OV-10A (AA-520)',
  },
  {
    id: 'MER',
    name: 'Castle Airport Tanker Base',
    lat: 37.381,
    lng: -120.568,
    type: 'CAL FIRE VLAT/LAT Logistics Base',
    unit: 'Madera-Mariposa-Merced Unit (MMU)',
    hq: 'Atwater / Merced, CA',
    elevation: '191 ft',
    runway: '11,802 ft',
    aircraft: 'DC-10 VLAT (T-912), C-130H, MD-87',
  },
  {
    id: 'PRA',
    name: 'Prather Helitack Base',
    lat: 37.039,
    lng: -119.516,
    type: 'CAL FIRE Helitack Base',
    unit: 'Fresno-Kings Unit (FKU)',
    hq: 'Prather, CA',
    elevation: '1,660 ft',
    runway: 'Sierra Foothills Helipad',
    aircraft: 'S-70i Firehawk (Copter 406), Crew 6',
  },
  {
    id: 'KEE',
    name: 'Keene Helitack Base (Tehachapi)',
    lat: 35.223,
    lng: -118.563,
    type: 'CAL FIRE Helitack Base',
    unit: 'Kern County / South Ops',
    hq: 'Keene / Tehachapi, CA',
    elevation: '2,600 ft',
    runway: 'Pass Helipad',
    aircraft: 'Bell 205A++ Super Huey (Copter 407), Crew 7',
  },
  {
    id: 'SMX',
    name: 'Santa Maria Tanker Base',
    lat: 34.899,
    lng: -120.457,
    type: 'CAL FIRE / USFS Airtanker Base',
    unit: 'Santa Barbara County / Central Coast',
    hq: 'Santa Maria, CA',
    elevation: '261 ft',
    runway: '8,004 ft',
    aircraft: 'C-130H MAFFS, King Air 200, OV-10A',
  },
  {
    id: 'WJF',
    name: 'Fox Field / Lancaster Tanker Base',
    lat: 34.741,
    lng: -118.218,
    type: 'Antelope Valley VLAT Base',
    unit: 'Los Angeles County / South Ops',
    hq: 'Lancaster, CA',
    elevation: '2,351 ft',
    runway: '7,201 ft',
    aircraft: 'BAe-146, S-64 Skycrane (Copter 408)',
  },
  {
    id: 'SBD',
    name: 'San Bernardino Air Attack Base',
    lat: 34.095,
    lng: -117.235,
    type: 'South Ops Heavy Tanker Hub',
    unit: 'San Bernardino Unit (BDU)',
    hq: 'San Bernardino, CA',
    elevation: '1,159 ft',
    runway: '10,001 ft',
    aircraft: 'DC-10 VLAT, RJ85, S-70i Firehawk',
  },
  {
    id: 'HMT',
    name: 'Hemet-Ryan Air Attack & Helitack Base',
    lat: 33.734,
    lng: -117.022,
    type: 'CAL FIRE Airtanker & Helitack',
    unit: 'Riverside Unit (RRU)',
    hq: 'Hemet, CA',
    elevation: '1,512 ft',
    runway: '4,314 ft',
    aircraft: 'S-2T (T-72), S-70i Firehawk (Copter 301)',
  },
  {
    id: 'KW',
    name: 'Keenwild Helitack Base (San Jacinto)',
    lat: 33.712,
    lng: -116.711,
    type: 'CAL FIRE / USFS Helitack',
    unit: 'Riverside Unit / San Jacinto',
    hq: 'Mountain Center, CA',
    elevation: '4,900 ft',
    runway: 'High-Elevation Mountain Helipad',
    aircraft: 'S-70M Firehawk (Copter 538), Crew 5',
  },
  {
    id: 'RNM',
    name: 'Ramona Air Attack Base',
    lat: 33.039,
    lng: -116.915,
    type: 'CAL FIRE Airtanker & Helitack',
    unit: 'San Diego Unit (MVU)',
    hq: 'Ramona, CA',
    elevation: '1,393 ft',
    runway: '5,001 ft',
    aircraft: 'RJ85 (T-160), S-2T (T-70), Bell 205A++',
  },
  {
    id: 'VCV',
    name: 'Victorville VLAT Logistics Hub',
    lat: 34.597,
    lng: -117.383,
    type: 'VLAT Primary Heavy Hub',
    unit: 'High Desert Logistics',
    hq: 'Victorville, CA',
    elevation: '2,885 ft',
    runway: '15,050 ft',
    aircraft: 'DC-10 VLAT (Tanker 910, 912)',
  },
];

// Graticules (Latitude & Longitude coordinate lines)
const GRATICULE_PARALLELS = [33, 35, 37, 39, 41];
const GRATICULE_MERIDIANS = [-124, -122, -120, -118, -116, -114];

interface WildfireTacticalMapProps {
  className?: string;
  showInspectorPanel?: boolean;
}

export const WildfireTacticalMap: React.FC<WildfireTacticalMapProps> = ({
  className = '',
  showInspectorPanel = true,
}) => {
  const {
    wildfires,
    resources,
    dispatches,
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
    isLiveFeedPaused,
    setIsLiveFeedPaused,
    triggerManualDispatch,
    simulateNewIncident,
  } = useLiveWildfire();

  // Component local state
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  // Zoom and pan transform state
  const [zoomTransform, setZoomTransform] = useState<{ k: number; x: number; y: number }>({ k: 1, x: 0, y: 0 });

  const [activeSector, setActiveSector] = useState<string>('statewide');
  const [filterMode, setFilterMode] = useState<'all' | 'wildfires' | 'tankers' | 'helicopters' | 'recon'>('all');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [declutterMode, setDeclutterMode] = useState<boolean>(false);

  // Tactical Layer Toggles
  const [layers, setLayers] = useState({
    wildfirePerimeters: true,
    fireRadiativeThermal: true,
    airTankers: true,
    helicopters: true,
    reconLead: true,
    districts: true,
    airBases: true,
    graticules: true,
    vectorTrails: true,
    tfrAirspace: true,
  });

  // Hover states for tooltips
  const [hoveredFire, setHoveredFire] = useState<ActiveWildfire | null>(null);
  const [hoveredResource, setHoveredResource] = useState<IncidentResource | null>(null);
  const [hoveredBase, setHoveredBase] = useState<(typeof TACTICAL_AIR_BASES)[number] | null>(null);

  // Audio feedback synthesizer
  const audioContextRef = useRef<AudioContext | null>(null);
  const playTacticalBeep = useCallback((freq = 880, type: OscillatorType = 'sine', duration = 0.04) => {
    if (!soundEnabled) return;
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Audio might be blocked by browser autoplay policy
    }
  }, [soundEnabled]);

  // Selected details
  const selectedFire = useMemo(() => {
    return wildfires.find((w) => w.id === selectedWildfireId) || null;
  }, [wildfires, selectedWildfireId]);

  const selectedResource = useMemo(() => {
    return resources.find((r) => r.id === selectedResourceId) || null;
  }, [resources, selectedResourceId]);

  // Filtered lists
  const visibleFires = useMemo(() => {
    if (filterMode === 'tankers' || filterMode === 'helicopters' || filterMode === 'recon') {
      return [];
    }
    return wildfires;
  }, [wildfires, filterMode]);

  const visibleResources = useMemo(() => {
    return resources.filter((res) => {
      if (filterMode === 'wildfires') return false;
      if (filterMode === 'tankers' && res.category !== 'air_tanker') return false;
      if (filterMode === 'helicopters' && res.category !== 'helicopter') return false;
      if (filterMode === 'recon' && res.category !== 'recon_lead') return false;
      return true;
    });
  }, [resources, filterMode]);

  // Viewport dimensions
  const [viewportDims, setViewportDims] = useState<{ width: number; height: number }>({
    width: 900,
    height: 640,
  });

  // Watch container dimensions
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const { clientWidth } = containerRef.current;
        const width = Math.max(640, clientWidth);
        const height = Math.max(540, Math.min(820, Math.round(width * 0.68)));
        setViewportDims({ width, height });
      }
    };
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Standard California D3 Mercator Projection (Fixed base coordinate system)
  const projection = useMemo(() => {
    const scaleFactor = viewportDims.width / 900;
    const statewide = TACTICAL_SECTORS[0]; // [-119.4179, 37.15], scale 2750
    return d3
      .geoMercator()
      .center([statewide.centerLng, statewide.centerLat])
      .scale(statewide.scale * scaleFactor)
      .translate([viewportDims.width / 2, viewportDims.height / 2]);
  }, [viewportDims]);

  const pathGenerator = useMemo(() => {
    return d3.geoPath().projection(projection);
  }, [projection]);

  // Initialize D3 Zoom and Pan Behavior on SVG Canvas
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.65, 8.0])
      .on('start', () => {
        isDraggingRef.current = false;
      })
      .on('zoom', (event) => {
        isDraggingRef.current = true;
        setZoomTransform({
          k: Number(event.transform.k.toFixed(2)),
          x: Math.round(event.transform.x),
          y: Math.round(event.transform.y),
        });
      })
      .on('end', () => {
        // Small delay to prevent accidental click clear after dragging
        setTimeout(() => {
          isDraggingRef.current = false;
        }, 100);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    return () => {
      svg.on('.zoom', null);
    };
  }, [viewportDims]);

  // Programmatic Zoom Handlers
  const handleZoomIn = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(260).call(zoomBehaviorRef.current.scaleBy, 1.4);
    playTacticalBeep(980, 'sine', 0.03);
  };

  const handleZoomOut = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(260).call(zoomBehaviorRef.current.scaleBy, 0.72);
    playTacticalBeep(740, 'sine', 0.03);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(360).call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
    setActiveSector('statewide');
    playTacticalBeep(640, 'sine', 0.04);
  };

  // Focus and Zoom in smoothly to a specific geographic lat/lng coordinate
  const handleFocusCoords = (lng: number, lat: number, targetScale = 2.4) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    const pt = projection([lng, lat]);
    if (!pt) return;
    const x = viewportDims.width / 2 - pt[0] * targetScale;
    const y = viewportDims.height / 2 - pt[1] * targetScale;
    const transform = d3.zoomIdentity.translate(x, y).scale(targetScale);
    d3.select(svgRef.current).transition().duration(520).call(zoomBehaviorRef.current.transform, transform);
    playTacticalBeep(1080, 'triangle', 0.06);
  };

  // Sector jump handler: zooms and centers directly onto the sector
  const handleSelectSector = (sectorId: string) => {
    setActiveSector(sectorId);
    const sec = TACTICAL_SECTORS.find((s) => s.id === sectorId) || TACTICAL_SECTORS[0];
    if (sectorId === 'statewide') {
      handleResetZoom();
    } else {
      handleFocusCoords(sec.centerLng, sec.centerLat, 2.2);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col rounded-2xl bg-slate-950 border border-cyan-500/30 shadow-2xl overflow-hidden font-mono text-slate-200 ${className}`}
    >
      {/* TOP COMMAND BAR: Tactical HUD Header & Real-Time UTC / Local Zulu Clocks */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-900/90 border-b border-cyan-500/20 backdrop-blur-md z-30">
        
        {/* Left: System Identification & Operational Status */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-red-950/80 border border-red-500/50 text-red-400 shadow-md shadow-red-950/50">
            <Flame className="w-5 h-5 animate-pulse text-amber-400" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-950 animate-ping" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-wider text-white uppercase flex items-center gap-1.5">
                <span>WILDFIRE TACTICAL MAP</span>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-cyan-950 border border-cyan-500/40 text-cyan-300">
                  D3 GEOSPATIAL ENGINE
                </span>
              </h3>
            </div>
            <p className="text-[11px] text-slate-400 flex items-center gap-2">
              <span>CAL FIRE & USFS INTERAGENCY AIR TACTICAL SUPERVISORY CORRIDOR</span>
              <span className="text-slate-600">·</span>
              <span className="text-emerald-400 font-bold">ADS-B / FIRMS LIVE TELEMETRY</span>
            </p>
          </div>
        </div>

        {/* Center: Live Zulu UTC / Local Clocks & Date */}
        <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-black/60 border border-slate-800 text-xs">
          <div className="flex items-center gap-1.5 text-cyan-300">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-bold tracking-wider">{liveTimeUtc}</span>
          </div>
          <span className="text-slate-700">|</span>
          <div className="flex items-center gap-1.5 text-amber-300">
            <Navigation className="w-3.5 h-3.5 text-amber-400" />
            <span>{liveTimeLocal}</span>
          </div>
          <span className="text-slate-700">|</span>
          <div className="flex items-center gap-1.5 text-slate-300 hidden sm:flex">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{liveDate}</span>
          </div>
        </div>

        {/* Right: Telemetry Controls (Pause/Play, Sound, Sortie Trigger, WS Simulate) */}
        <div className="flex items-center gap-2">
          {/* Live Feed Status Indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px]">
            <span className={`w-2 h-2 rounded-full ${isLiveFeedPaused ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`} />
            <span className="font-semibold text-slate-300">
              {isLiveFeedPaused ? 'TELEMETRY PAUSED' : 'LIVE 1-SEC TICKS'}
            </span>
          </div>

          {/* Pause / Resume Button */}
          <button
            onClick={() => {
              setIsLiveFeedPaused(!isLiveFeedPaused);
              playTacticalBeep(isLiveFeedPaused ? 880 : 440, 'sine', 0.05);
            }}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              isLiveFeedPaused
                ? 'bg-amber-950/80 border-amber-500 text-amber-300'
                : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
            }`}
            title={isLiveFeedPaused ? 'Resume real-time telemetry stream' : 'Pause telemetry stream'}
          >
            {isLiveFeedPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>

          {/* Sound Toggle */}
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              playTacticalBeep(soundEnabled ? 350 : 700, 'sine', 0.06);
            }}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
            title={soundEnabled ? 'Mute tactical audio cues' : 'Enable tactical audio cues'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Manual Dispatch Trigger */}
          <button
            onClick={() => {
              triggerManualDispatch();
              playTacticalBeep(1100, 'triangle', 0.08);
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-950/80 hover:bg-red-900/90 border border-red-500/60 text-red-300 hover:text-white font-bold text-xs transition-all cursor-pointer shadow-md shadow-red-950"
            title="Trigger an urgent tactical wildfire sortie dispatch"
          >
            <Radio className="w-3.5 h-3.5 text-red-400 animate-pulse" />
            <span>SORTIE SURGE</span>
          </button>

          {/* Simulate New WebSocket Incident */}
          <button
            onClick={() => {
              simulateNewIncident();
              playTacticalBeep(1200, 'triangle', 0.1);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-950/80 hover:bg-orange-900/90 border border-orange-500/60 text-orange-300 hover:text-white font-bold text-xs transition-all cursor-pointer shadow-md shadow-orange-950"
            title="Simulate WebSocket broadcast of a new live wildfire incident with entrance animation"
          >
            <Sparkles className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
            <span>+ LIVE WS INCIDENT</span>
          </button>
        </div>
      </div>

      {/* SECONDARY CONTROL BAR: Sector Selectors, Filtering, & Tactical Aggregates */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 bg-slate-950/80 border-b border-slate-800/80 text-xs z-20">
        
        {/* Sector Quick Jump Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider shrink-0 mr-1">
            SECTOR FOCUS:
          </span>
          {TACTICAL_SECTORS.map((sec) => (
            <button
              key={sec.id}
              onClick={() => handleSelectSector(sec.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-all cursor-pointer whitespace-nowrap border ${
                activeSector === sec.id
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold shadow-sm shadow-cyan-950'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
              title={`Zoom and focus map on ${sec.name}`}
            >
              {sec.shortLabel}
            </button>
          ))}
          <button
            onClick={handleResetZoom}
            className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-white text-[10px] transition-all cursor-pointer ml-1"
            title="Reset map view to statewide 100%"
          >
            <RotateCcw className="w-3 h-3" />
            <span>RESET</span>
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider shrink-0 mr-1">
            FILTER:
          </span>
          {[
            { id: 'all', label: 'All Assets', count: wildfires.length + resources.length },
            { id: 'wildfires', label: '🔥 Wildfires', count: wildfires.length },
            { id: 'tankers', label: '✈️ Tankers', count: resources.filter((r) => r.category === 'air_tanker').length },
            { id: 'helicopters', label: '🚁 Helitack', count: resources.filter((r) => r.category === 'helicopter').length },
            { id: 'recon', label: '🎯 Lead/Recon', count: resources.filter((r) => r.category === 'recon_lead').length },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setFilterMode(item.id as any);
                playTacticalBeep(item.id === 'wildfires' ? 1050 : 800, 'sine', 0.03);
              }}
              className={`px-2 py-0.5 rounded text-[10px] transition-all cursor-pointer whitespace-nowrap border ${
                filterMode === item.id
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold'
                  : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{item.label}</span>
              <span className="ml-1 opacity-60">({item.count})</span>
            </button>
          ))}
        </div>

        {/* Live Metrics Snapshot Banner */}
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <div>
            Total Burn: <strong className="text-red-400 font-bold">{totalAcres.toLocaleString()} ac</strong>
          </div>
          <span className="text-slate-700">|</span>
          <div>
            Mean Containment: <strong className="text-emerald-400 font-bold">{averageContainment}%</strong>
          </div>
          <span className="text-slate-700">|</span>
          <div>
            Airborne Units: <strong className="text-cyan-400 font-bold">{activeAirframesCount} Sorties</strong>
          </div>
        </div>
      </div>

      {/* MAIN VIEWPORT: Map Canvas & Tactical Side Inspector */}
      <div className="relative flex-1 min-h-[540px] bg-slate-950 overflow-hidden select-none">
        
        {/* Layer Controls HUD Pill (Floating Top-Left) */}
        <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5 bg-slate-950/85 backdrop-blur-md p-2 rounded-xl border border-slate-800 shadow-xl text-[10px] max-w-[200px]">
          <div className="flex items-center justify-between pb-1 border-b border-slate-800 text-slate-400 font-bold">
            <span className="flex items-center gap-1">
              <Layers className="w-3 h-3 text-cyan-400" />
              <span>MAP LAYERS</span>
            </span>
          </div>

          <label className="flex items-center justify-between cursor-pointer hover:text-white">
            <span className="flex items-center gap-1.5 text-red-400">
              <Flame className="w-3 h-3" />
              <span>Wildfires</span>
            </span>
            <input
              type="checkbox"
              checked={layers.wildfirePerimeters}
              onChange={(e) => setLayers({ ...layers, wildfirePerimeters: e.target.checked })}
              className="accent-red-500 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer hover:text-white">
            <span className="flex items-center gap-1.5 text-cyan-400">
              <Plane className="w-3 h-3" />
              <span>Air Tankers</span>
            </span>
            <input
              type="checkbox"
              checked={layers.airTankers}
              onChange={(e) => setLayers({ ...layers, airTankers: e.target.checked })}
              className="accent-cyan-500 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer hover:text-white">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <Navigation className="w-3 h-3" />
              <span>Helitack</span>
            </span>
            <input
              type="checkbox"
              checked={layers.helicopters}
              onChange={(e) => setLayers({ ...layers, helicopters: e.target.checked })}
              className="accent-emerald-500 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer hover:text-white">
            <span className="flex items-center gap-1.5 text-amber-400">
              <Compass className="w-3 h-3" />
              <span>Flight Vectors</span>
            </span>
            <input
              type="checkbox"
              checked={layers.vectorTrails}
              onChange={(e) => setLayers({ ...layers, vectorTrails: e.target.checked })}
              className="accent-amber-500 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer hover:text-white">
            <span className="flex items-center gap-1.5 text-sky-400">
              <MapPin className="w-3 h-3" />
              <span>Air Bases</span>
            </span>
            <input
              type="checkbox"
              checked={layers.airBases}
              onChange={(e) => setLayers({ ...layers, airBases: e.target.checked })}
              className="accent-sky-500 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer hover:text-white">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Crosshair className="w-3 h-3" />
              <span>Grid Graticule</span>
            </span>
            <input
              type="checkbox"
              checked={layers.graticules}
              onChange={(e) => setLayers({ ...layers, graticules: e.target.checked })}
              className="accent-cyan-500 cursor-pointer"
            />
          </label>
        </div>

        {/* FLOATING TACTICAL ZOOM CONTROLS (Top-Right HUD) */}
        <div className="absolute top-3 right-3 z-30 flex flex-col items-end gap-1.5 font-mono text-[10px]">
          <div className="flex items-center gap-1.5 bg-slate-950/90 backdrop-blur-md p-1.5 rounded-xl border border-cyan-500/40 shadow-2xl">
            {/* Zoom In Button */}
            <button
              onClick={handleZoomIn}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-900 hover:bg-cyan-950 border border-slate-700 hover:border-cyan-400 text-slate-200 hover:text-cyan-300 font-bold transition-all cursor-pointer shadow-md"
              title="Zoom In (or Scroll Wheel Up)"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            {/* Zoom Out Button */}
            <button
              onClick={handleZoomOut}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-900 hover:bg-cyan-950 border border-slate-700 hover:border-cyan-400 text-slate-200 hover:text-cyan-300 font-bold transition-all cursor-pointer shadow-md"
              title="Zoom Out (or Scroll Wheel Down)"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            {/* Zoom Percentage / Reset Button */}
            <button
              onClick={handleResetZoom}
              className="px-2 h-7 flex items-center justify-center gap-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 text-cyan-300 font-bold text-[10px] transition-all cursor-pointer"
              title="Reset Zoom & Pan to 100%"
            >
              <RotateCcw className="w-3 h-3 text-slate-400" />
              <span>{Math.round(zoomTransform.k * 100)}%</span>
            </button>

            {/* Declutter Mode Toggle */}
            <button
              onClick={() => {
                setDeclutterMode(!declutterMode);
                playTacticalBeep(declutterMode ? 650 : 1050, 'sawtooth', 0.04);
              }}
              className={`px-2 h-7 rounded-lg border font-bold text-[10px] transition-all cursor-pointer ${
                declutterMode
                  ? 'bg-emerald-950/90 border-emerald-500 text-emerald-300 shadow-sm shadow-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
              }`}
              title="Toggle Declutter Mode: Eliminates overlapping text boxes in dense sectors"
            >
              {declutterMode ? 'CLEAN: ON' : 'DECLUTTER'}
            </button>
          </div>

          <div className="flex items-center gap-2 text-[9px] text-slate-400 bg-black/70 px-2 py-0.5 rounded border border-slate-800 pointer-events-none">
            <span>DRAG TO PAN</span>
            <span className="text-slate-600">·</span>
            <span>SCROLL TO ZOOM</span>
          </div>
        </div>

        {/* SVG Tactical Map Rendered by D3 */}
        <svg
          ref={svgRef}
          width={viewportDims.width}
          height={viewportDims.height}
          className="w-full h-full relative z-10 cursor-grab active:cursor-grabbing"
          viewBox={`0 0 ${viewportDims.width} ${viewportDims.height}`}
          style={{ background: '#020617' }}
        >
          <defs>
            {/* Glow Filter for Wildfire Hotspots */}
            <filter id="fireHotspotGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feColorMatrix
                type="matrix"
                values="
                  1 0 0 0 1
                  0 0.3 0 0 0.2
                  0 0 0 0 0
                  0 0 0 1 0"
                result="coloredBlur"
              />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Cyan Avionics Glow */}
            <filter id="avionicsGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Radial Thermal Heat Gradient */}
            <radialGradient id="thermalRadial" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.75" />
              <stop offset="40%" stopColor="#ea580c" stopOpacity="0.45" />
              <stop offset="80%" stopColor="#f59e0b" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>

            {/* Tactical Grid Pattern */}
            <pattern id="tacGridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#0f172a" strokeWidth="0.8" />
              <circle cx="0" cy="0" r="1" fill="#1e293b" />
            </pattern>
          </defs>

          {/* Background Grid (Fixed to Viewport) */}
          <rect
            width={viewportDims.width}
            height={viewportDims.height}
            fill="url(#tacGridPattern)"
            onClick={() => {
              if (!isDraggingRef.current) {
                setSelectedWildfireId(null);
                setSelectedResourceId(null);
              }
            }}
          />

          {/* ZOOMABLE & PANNABLE MAP CONTENT CONTAINER */}
          <g
            className="zoomable-content"
            transform={`translate(${zoomTransform.x}, ${zoomTransform.y}) scale(${zoomTransform.k})`}
          >
            {/* 1. Tactical Graticules (Latitude & Longitude Grid Lines) */}
            {layers.graticules && (
              <g className="graticules pointer-events-none" opacity="0.32">
                {GRATICULE_PARALLELS.map((lat) => {
                  const p1 = projection([-125, lat]);
                  const p2 = projection([-113, lat]);
                  if (!p1 || !p2) return null;
                  return (
                    <g key={`parallel-${lat}`}>
                      <line
                        x1={p1[0]}
                        y1={p1[1]}
                        x2={p2[0]}
                        y2={p2[1]}
                        stroke="#0891b2"
                        strokeWidth="0.8"
                        strokeDasharray="2 4"
                      />
                      <text
                        x={20}
                        y={p1[1] - 4}
                        fill="#0891b2"
                        fontSize="9"
                        fontFamily="monospace"
                        opacity="0.8"
                      >
                        {lat}°00' N
                      </text>
                    </g>
                  );
                })}

                {GRATICULE_MERIDIANS.map((lng) => {
                  const p1 = projection([lng, 43]);
                  const p2 = projection([lng, 31]);
                  if (!p1 || !p2) return null;
                  return (
                    <g key={`meridian-${lng}`}>
                      <line
                        x1={p1[0]}
                        y1={p1[1]}
                        x2={p2[0]}
                        y2={p2[1]}
                        stroke="#0891b2"
                        strokeWidth="0.8"
                        strokeDasharray="2 4"
                      />
                      <text
                        x={p1[0] + 4}
                        y={viewportDims.height - 15}
                        fill="#0891b2"
                        fontSize="9"
                        fontFamily="monospace"
                        opacity="0.8"
                      >
                        {Math.abs(lng)}°00' W
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* 2. California State Boundary & Operational Districts */}
            <g className="california-boundaries pointer-events-none">
              <path
                d={pathGenerator(CALIFORNIA_BORDER_FEATURE as any) || ''}
                fill="#091428"
                fillOpacity="0.8"
                stroke="#0ea5e9"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={pathGenerator(CALIFORNIA_BORDER_FEATURE as any) || ''}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="0.8"
                strokeDasharray="4 3"
                opacity="0.5"
              />

              {/* District Internal Contours */}
              {layers.districts && CALIFORNIA_DISTRICTS.map((dist) => {
                const points = dist.coordinates.map((c) => projection(c)).filter(Boolean) as [number, number][];
                if (points.length < 2) return null;
                const pathStr = d3.line()(points) + ' Z';
                const centroid = projection(dist.centroid);
                return (
                  <g key={dist.id} opacity="0.6">
                    <path
                      d={pathStr}
                      fill="none"
                      stroke="#0284c7"
                      strokeWidth="0.9"
                      strokeDasharray="2 3"
                    />
                    {centroid && (
                      <text
                        x={centroid[0]}
                        y={centroid[1]}
                        textAnchor="middle"
                        fill="#38bdf8"
                        fontSize="8"
                        fontFamily="monospace"
                        opacity="0.5"
                        letterSpacing="1px"
                      >
                        {dist.code}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>

            {/* 3. Cal Fire & USFS Air Attack Bases (Interactive & Clickable to Focus) */}
            {layers.airBases && (
              <g className="air-bases">
                {TACTICAL_AIR_BASES.map((base) => {
                  const pt = projection([base.lng, base.lat]);
                  if (!pt) return null;
                  const isHeli = base.type.includes('Helitack');
                  const isHUU = base.id === 'FOT' || base.id === 'O19';
                  const isHovered = hoveredBase?.id === base.id;

                  return (
                    <g
                      key={base.id}
                      transform={`translate(${pt[0]}, ${pt[1]})`}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isDraggingRef.current) {
                          handleFocusCoords(base.lng, base.lat, 3.8);
                          playTacticalBeep(1180, 'sine', 0.05);
                        }
                      }}
                      onMouseEnter={() => setHoveredBase(base)}
                      onMouseLeave={() => setHoveredBase(null)}
                    >
                      {/* Generous Hit Target */}
                      <circle r="18" fill="transparent" className="cursor-pointer pointer-events-auto" />

                      {/* Halo ring for HUU or hovered */}
                      {(isHUU || isHovered) && (
                        <circle
                          r={isHovered ? 14 : 11}
                          fill="none"
                          stroke={isHUU ? '#10b981' : '#38bdf8'}
                          strokeWidth="1"
                          strokeDasharray="2 2"
                          className="animate-spin pointer-events-none"
                          style={{ animationDuration: '10s' }}
                          opacity={isHovered ? 0.95 : 0.65}
                        />
                      )}

                      {/* Base Icon: Diamond for Airtanker, Hexagon/Circle for Helitack */}
                      {isHeli ? (
                        <circle
                          r="5.5"
                          fill={isHUU ? '#064e3b' : '#0284c7'}
                          stroke={isHUU ? '#34d399' : '#38bdf8'}
                          strokeWidth={isHovered ? 2 : 1.4}
                          className="pointer-events-none"
                        />
                      ) : (
                        <polygon
                          points="0,-6 6,0 0,6 -6,0"
                          fill={isHUU ? '#064e3b' : '#0284c7'}
                          stroke={isHUU ? '#34d399' : '#38bdf8'}
                          strokeWidth={isHovered ? 2 : 1.4}
                          className="pointer-events-none"
                        />
                      )}

                      <circle r="1.8" fill="#ffffff" className="pointer-events-none" />

                      {/* Base Code Callout */}
                      <text
                        x="9"
                        y="3"
                        fill={isHUU ? '#6ee7b7' : '#7dd3fc'}
                        fontSize="8.5"
                        fontFamily="monospace"
                        fontWeight="bold"
                        opacity={isHovered ? 1 : 0.85}
                        className="pointer-events-none select-none"
                      >
                        {base.id}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* 4. TFR Airspace Cylinders */}
            {layers.tfrAirspace && layers.wildfirePerimeters && (
              <g className="tfr-airspace pointer-events-none">
                {visibleFires.map((fire) => {
                  const pt = projection([fire.lng, fire.lat]);
                  if (!pt) return null;
                  const tfrRadius = Math.max(26, Math.min(60, Math.sqrt(fire.acres) * 0.65));
                  return (
                    <g key={`tfr-${fire.id}`}>
                      <circle
                        cx={pt[0]}
                        cy={pt[1]}
                        r={tfrRadius}
                        fill="none"
                        stroke="#f97316"
                        strokeWidth="0.9"
                        strokeDasharray="3 3"
                        opacity="0.45"
                      />
                      <text
                        x={pt[0] + tfrRadius - 12}
                        y={pt[1] - tfrRadius + 8}
                        fill="#fb923c"
                        fontSize="7.5"
                        fontFamily="monospace"
                        opacity="0.6"
                      >
                        TFR
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* 5. ACTIVE WILDFIRE INCIDENTS (WITH HIGH-PRECISION HIT TARGETS & CLEAN FRAMER MOTION ANIMATION) */}
            {layers.wildfirePerimeters && (
              <g className="wildfires-layer">
                <AnimatePresence>
                  {visibleFires.map((fire, index) => {
                    const pt = projection([fire.lng, fire.lat]);
                    if (!pt) return null;
                    const isSelected = selectedWildfireId === fire.id;
                    const isHovered = hoveredFire?.id === fire.id;

                    // Dynamic radius based on fire acreage
                    const burnRadius = Math.max(13, Math.min(34, Math.sqrt(fire.acres) * 0.4));
                    const showFullLabel = isSelected || isHovered || (!declutterMode && zoomTransform.k > 1.25);

                    return (
                      <g
                        key={fire.id}
                        transform={`translate(${pt[0]}, ${pt[1]})`}
                        className="cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isDraggingRef.current) {
                            setSelectedWildfireId(fire.id);
                            setSelectedResourceId(null);
                            playTacticalBeep(980, 'triangle', 0.08);
                          }
                        }}
                        onMouseEnter={() => setHoveredFire(fire)}
                        onMouseLeave={() => setHoveredFire(null)}
                      >
                        <motion.g
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0, transition: { duration: 0.25 } }}
                          transition={{
                            type: 'spring',
                            stiffness: 270,
                            damping: 20,
                            mass: 0.8,
                            delay: Math.min(index * 0.05, 0.35),
                          }}
                          whileHover={{ scale: 1.14 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {/* INVISIBLE GENEROUS HIT TARGET (Ensures Effortless Clicking on Icons) */}
                          <circle
                            r={Math.max(26, burnRadius + 8)}
                            fill="transparent"
                            className="cursor-pointer pointer-events-auto"
                          />

                        {/* Live Entrance Shockwave Radar Blast Ring */}
                        <motion.circle
                          initial={{ r: burnRadius * 0.2, opacity: 1, strokeWidth: 4 }}
                          animate={{
                            r: [burnRadius * 0.4, burnRadius * 2.5, burnRadius * 3.6],
                            opacity: [1, 0.45, 0],
                            strokeWidth: [4, 1.5, 0],
                          }}
                          transition={{
                            duration: 1.8,
                            ease: 'easeOut',
                            repeat: 0,
                          }}
                          fill="none"
                          stroke="#ef4444"
                          className="pointer-events-none"
                        />

                        {/* Continuous Pulsing Thermal Dissipation Field */}
                        {layers.fireRadiativeThermal && (
                          <motion.circle
                            r={burnRadius * 2.1}
                            fill="url(#thermalRadial)"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{
                              opacity: isSelected ? [0.85, 1, 0.85] : [0.55, 0.85, 0.55],
                              scale: [0.94, 1.15, 0.94],
                            }}
                            transition={{
                              repeat: Infinity,
                              duration: 2.2,
                              ease: 'easeInOut',
                            }}
                            className="pointer-events-none"
                          />
                        )}

                        {/* Outer Perimeter Warning Ring with Selection Reticle */}
                        <circle
                          r={burnRadius}
                          fill={isSelected ? 'rgba(239, 68, 68, 0.4)' : 'rgba(239, 68, 68, 0.22)'}
                          stroke={isSelected ? '#facc15' : isHovered ? '#ff6467' : '#ef4444'}
                          strokeWidth={isSelected ? 2.5 : 1.5}
                          strokeDasharray={isSelected ? 'none' : '3 2'}
                          filter="url(#fireHotspotGlow)"
                          className="pointer-events-none"
                        />

                        {/* Selection Reticle Corners */}
                        {isSelected && (
                          <g className="pointer-events-none">
                            <circle r={burnRadius + 6} fill="none" stroke="#facc15" strokeWidth="1" strokeDasharray="4 4" className="animate-spin" style={{ animationDuration: '8s' }} />
                          </g>
                        )}

                        {/* Animated Containment Arc Progress (Green arc showing % containment) */}
                        {fire.containmentPct > 0 && (
                          <motion.circle
                            r={burnRadius + 3}
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            transform="rotate(-90)"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: fire.containmentPct / 100, opacity: 1 }}
                            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
                            className="pointer-events-none"
                          />
                        )}

                        {/* Blazing Flame Core Icon with Living Ember Strobe */}
                        <g transform="translate(0, -2)" className="pointer-events-none">
                          <circle cx="0" cy="2" r="6" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1" />
                          <motion.circle
                            cx="0"
                            cy="2"
                            r="2.5"
                            fill="#facc15"
                            animate={{
                              scale: [1, 1.6, 1],
                              opacity: [0.8, 1, 0.8],
                            }}
                            transition={{
                              repeat: Infinity,
                              duration: 1.3,
                              ease: 'easeInOut',
                            }}
                          />
                        </g>

                        {/* Clean High-Tech Callout Pill (Expands on Hover, Selection, or Zoom) */}
                        <g transform={`translate(${burnRadius + 6}, -8)`} className="pointer-events-none">
                          {showFullLabel ? (
                            <motion.g
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.18 }}
                            >
                              <rect
                                x="-2"
                                y="-8"
                                width={Math.max(88, fire.name.length * 6.6 + 14)}
                                height="26"
                                rx="4"
                                fill="rgba(2, 6, 23, 0.94)"
                                stroke={isSelected ? '#facc15' : isHovered ? '#ef4444' : 'rgba(239, 68, 68, 0.6)'}
                                strokeWidth={isSelected ? 1.5 : 1}
                              />
                              <text x="4" y="3" fill="#ffffff" fontSize="9" fontWeight="bold" fontFamily="monospace">
                                {fire.name}
                              </text>
                              <text x="4" y="14" fill="#f87171" fontSize="7.5" fontFamily="monospace">
                                {fire.acres.toLocaleString()} ac · {fire.containmentPct}% cont
                              </text>
                            </motion.g>
                          ) : (
                            // Minimalist Compact Badge in Declutter / Zoomed Out Mode
                            <g>
                              <rect
                                x="-1"
                                y="-6"
                                width={Math.min(68, fire.name.split(' ')[0].length * 7 + 8)}
                                height="14"
                                rx="3"
                                fill="rgba(2, 6, 23, 0.9)"
                                stroke={isSelected ? '#facc15' : 'rgba(239, 68, 68, 0.5)'}
                                strokeWidth="0.8"
                              />
                              <text x="3" y="4" fill="#f87171" fontSize="8" fontWeight="bold" fontFamily="monospace">
                                {fire.name.split(' ')[0]}
                              </text>
                            </g>
                          )}
                        </g>
                      </motion.g>
                    </g>
                  );
                  })}
                </AnimatePresence>
              </g>
            )}

            {/* 6. INCIDENT RESOURCES (WITH GENEROUS HIT TARGETS & CLEAN ROTATIONS) */}
            <g className="resources-layer">
              <AnimatePresence>
                {visibleResources.map((res, index) => {
                  const pt = projection([res.lng, res.lat]);
                  if (!pt) return null;
                  const isSelected = selectedResourceId === res.id;
                  const isHovered = hoveredResource?.id === res.id;
                  const heading = res.heading || 0;

                  const isTanker = res.category === 'air_tanker';
                  const isHeli = res.category === 'helicopter';
                  const isRecon = res.category === 'recon_lead';

                  const mainColor = isTanker ? '#38bdf8' : isHeli ? '#34d399' : isRecon ? '#fbbf24' : '#a78bfa';
                  const showFullLabel = isSelected || isHovered || (!declutterMode && zoomTransform.k > 1.25);

                  return (
                    <g
                      key={res.id}
                      transform={`translate(${pt[0]}, ${pt[1]})`}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isDraggingRef.current) {
                          setSelectedResourceId(res.id);
                          setSelectedWildfireId(null);
                          playTacticalBeep(1150, 'sine', 0.05);
                        }
                      }}
                      onMouseEnter={() => setHoveredResource(res)}
                      onMouseLeave={() => setHoveredResource(null)}
                    >
                      <motion.g
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{
                          type: 'spring',
                          stiffness: 280,
                          damping: 22,
                          delay: Math.min(index * 0.04, 0.3),
                        }}
                        whileHover={{ scale: 1.18 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {/* INVISIBLE GENEROUS HIT TARGET (Ensures Easy Clicks on Aircraft) */}
                        <circle
                          r={24}
                          fill="transparent"
                          className="cursor-pointer pointer-events-auto"
                        />

                      {/* Selection Reticle Brackets */}
                      {isSelected && (
                        <g className="pointer-events-none">
                          <circle r={18} fill="none" stroke="#facc15" strokeWidth="1.2" strokeDasharray="3 3" className="animate-spin" style={{ animationDuration: '6s' }} />
                        </g>
                      )}

                      {/* Trajectory Vector Projection (Travel Line in Heading Direction) */}
                      {layers.vectorTrails && (
                        <g transform={`rotate(${heading})`} className="pointer-events-none">
                          <line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="-26"
                            stroke={mainColor}
                            strokeWidth="1.2"
                            strokeDasharray="3 2"
                            opacity="0.85"
                          />
                          <polygon points="0,-30 -3,-25 3,-25" fill={mainColor} />
                        </g>
                      )}

                      {/* Rotated Airframe Silhouette */}
                      <g transform={`rotate(${heading})`} className="pointer-events-none">
                        {isTanker && (
                          // Swept-Wing Heavy Air Tanker (DC-10 / C-130)
                          <g filter={isSelected ? 'url(#avionicsGlow)' : undefined}>
                            <path
                              d="M 0 -11 L 2 -6 L 11 2 L 11 4 L 3 3 L 2 9 L 6 12 L -6 12 L -2 9 L -3 3 L -11 4 L -11 2 L -2 -6 Z"
                              fill="#082f49"
                              stroke={isSelected ? '#facc15' : isHovered ? '#7dd3fc' : '#0ea5e9'}
                              strokeWidth={isSelected ? 1.8 : 1.3}
                            />
                            <circle cx="5" cy="2" r="1.2" fill="#ffffff" />
                            <circle cx="-5" cy="2" r="1.2" fill="#ffffff" />
                          </g>
                        )}

                        {isHeli && (
                          // Helitack Rotorcraft with Rotor Blades
                          <g filter={isSelected ? 'url(#avionicsGlow)' : undefined}>
                            <rect
                              x="-2.5"
                              y="-6"
                              width="5"
                              height="12"
                              rx="2.5"
                              fill="#022c22"
                              stroke={isSelected ? '#facc15' : isHovered ? '#6ee7b7' : '#10b981'}
                              strokeWidth={isSelected ? 1.8 : 1.3}
                            />
                            <line x1="-10" y1="-2" x2="10" y2="-2" stroke="#6ee7b7" strokeWidth="1.5" />
                            <line x1="-2" y1="-10" x2="-2" y2="6" stroke="#6ee7b7" strokeWidth="1" opacity="0.6" />
                            <line x1="0" y1="6" x2="0" y2="13" stroke="#10b981" strokeWidth="1" />
                            <line x1="-3" y1="13" x2="3" y2="13" stroke="#34d399" strokeWidth="1" />
                          </g>
                        )}

                        {isRecon && (
                          // Recon / Lead Diamond Reticle
                          <g filter={isSelected ? 'url(#avionicsGlow)' : undefined}>
                            <polygon
                              points="0,-8 7,0 0,8 -7,0"
                              fill="#451a03"
                              stroke={isSelected ? '#facc15' : isHovered ? '#fde047' : '#f59e0b'}
                              strokeWidth={isSelected ? 1.8 : 1.3}
                            />
                            <circle r="2" fill="#ffffff" />
                          </g>
                        )}

                        {!isTanker && !isHeli && !isRecon && (
                          // Ground Strike Team Unit
                          <rect
                            x="-5"
                            y="-5"
                            width="10"
                            height="10"
                            rx="2"
                            fill="#2e1065"
                            stroke="#a855f7"
                            strokeWidth="1.3"
                          />
                        )}
                      </g>

                      {/* Transponder Callsign Tag */}
                      <g transform="translate(10, -6)" className="pointer-events-none">
                        {showFullLabel ? (
                          <g>
                            <rect
                              x="-2"
                              y="-8"
                              width={Math.max(62, res.callsign.length * 6.4 + 8)}
                              height="20"
                              rx="3"
                              fill="rgba(2, 6, 23, 0.9)"
                              stroke={isSelected ? '#facc15' : isHovered ? mainColor : 'rgba(51, 65, 85, 0.7)'}
                              strokeWidth={isSelected ? 1.4 : 0.8}
                            />
                            <text x="3" y="1" fill="#ffffff" fontSize="8" fontWeight="bold" fontFamily="monospace">
                              {res.callsign}
                            </text>
                            <text x="3" y="9" fill={mainColor} fontSize="7" fontFamily="monospace">
                              {res.altitudeFt ? `${(res.altitudeFt / 1000).toFixed(1)}k'` : 'SURF'} · {res.speedKnots}kts
                            </text>
                          </g>
                        ) : (
                          <g>
                            <rect
                              x="-1"
                              y="-5"
                              width={Math.min(50, res.callsign.length * 6 + 4)}
                              height="12"
                              rx="2"
                              fill="rgba(2, 6, 23, 0.85)"
                              stroke={isSelected ? '#facc15' : 'rgba(51, 65, 85, 0.7)'}
                              strokeWidth="0.7"
                            />
                            <text x="2" y="3" fill="#e2e8f0" fontSize="7" fontWeight="bold" fontFamily="monospace">
                              {res.callsign.replace('TANKER-', 'T-').replace('COPTER-', 'H-')}
                            </text>
                          </g>
                        )}
                      </g>
                    </motion.g>
                  </g>
                );
                })}
              </AnimatePresence>
            </g>
          </g>
        </svg>

        {/* Hover Tooltip Overlay (Anchored to Screen Coords) */}
        {hoveredFire && !selectedWildfireId && (
          <div className="absolute bottom-14 left-4 z-40 pointer-events-none p-3 rounded-xl bg-slate-950/95 border border-red-500/70 shadow-2xl backdrop-blur-md text-xs max-w-xs animate-in fade-in">
            <div className="flex items-center justify-between pb-1 border-b border-red-900/50 mb-1.5">
              <span className="font-bold text-white text-xs flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>{hoveredFire.name}</span>
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-red-950 text-red-400 border border-red-800">
                {hoveredFire.threatLevel}
              </span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">County:</span>
                <span className="font-semibold">{hoveredFire.county}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Burned:</span>
                <span className="text-red-400 font-bold">{hoveredFire.acres.toLocaleString()} acres ({hoveredFire.containmentPct}% cont)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Radiative Power:</span>
                <span className="text-amber-400 font-semibold">{hoveredFire.fireRadiativePowerMW} MW</span>
              </div>
              <div className="text-[10px] text-cyan-300 pt-1 border-t border-slate-800">
                CLICK TO INSPECT & COMMIT SORTIES
              </div>
            </div>
          </div>
        )}

        {hoveredResource && !selectedResourceId && (
          <div className="absolute bottom-14 left-4 z-40 pointer-events-none p-3 rounded-xl bg-slate-950/95 border border-cyan-500/70 shadow-2xl backdrop-blur-md text-xs max-w-xs animate-in fade-in">
            <div className="flex items-center justify-between pb-1 border-b border-cyan-900/50 mb-1.5">
              <span className="font-bold text-white text-xs flex items-center gap-1.5">
                <Plane className="w-3.5 h-3.5 text-cyan-400" />
                <span>{hoveredResource.callsign}</span>
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                {hoveredResource.status}
              </span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Model:</span>
                <span className="font-semibold">{hoveredResource.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Altitude / Speed:</span>
                <span>{hoveredResource.altitudeFt?.toLocaleString() || 'Surface'} ft · {hoveredResource.speedKnots} kts</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Assigned Incident:</span>
                <span className="text-amber-400 font-semibold">{hoveredResource.assignedIncident}</span>
              </div>
              <div className="text-[10px] text-cyan-300 pt-1 border-t border-slate-800">
                CLICK TO VIEW AVIONICS DOSSIER
              </div>
            </div>
          </div>
        )}

        {/* Air Base Hover Tooltip Overlay */}
        {hoveredBase && !selectedWildfireId && !selectedResourceId && (
          <div className="absolute bottom-14 left-4 z-40 pointer-events-none p-3 rounded-xl bg-slate-950/95 border border-emerald-500/70 shadow-2xl backdrop-blur-md text-xs max-w-xs animate-in fade-in">
            <div className="flex items-center justify-between pb-1 border-b border-emerald-900/50 mb-1.5">
              <span className="font-bold text-white text-xs flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-emerald-400" />
                <span>{hoveredBase.name}</span>
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                {hoveredBase.id}
              </span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Unit / HQ:</span>
                <span className="font-semibold text-emerald-300">{hoveredBase.hq || hoveredBase.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Facility Type:</span>
                <span className="font-semibold">{hoveredBase.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Elev / Runway:</span>
                <span>{hoveredBase.elevation} · {hoveredBase.runway}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Assigned Fleet:</span>
                <span className="text-cyan-300 font-mono text-[10px]">{hoveredBase.aircraft}</span>
              </div>
              <div className="text-[10px] text-emerald-400 pt-1 border-t border-slate-800">
                CLICK BASE TO CENTER & ZOOM IN
              </div>
            </div>
          </div>
        )}

        {/* Selected Wildfire Tactical Inspector Card (Bottom Overlay) */}
        {selectedFire && (
          <div className="absolute bottom-4 left-4 right-4 md:right-auto md:w-96 z-30 p-4 rounded-xl bg-slate-950/95 border border-red-500/60 backdrop-blur-xl shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between pb-2 border-b border-red-900/40 mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-red-950 border border-red-500/50 text-red-400">
                  <Flame className="w-4 h-4 animate-pulse text-amber-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white tracking-wider uppercase">{selectedFire.name}</h4>
                  <p className="text-[10px] text-slate-400">{selectedFire.county}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5">
                {/* Focus Target Button */}
                <button
                  onClick={() => handleFocusCoords(selectedFire.lng, selectedFire.lat, 3.2)}
                  className="px-2 py-1 rounded-md bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                  title="Center map and zoom in onto this wildfire"
                >
                  <Target className="w-3 h-3 text-cyan-400" />
                  <span>FOCUS</span>
                </button>
                <button
                  onClick={() => setSelectedWildfireId(null)}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] mb-3">
              <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">BURNED ACREAGE</span>
                <strong className="text-sm font-bold text-red-400">{selectedFire.acres.toLocaleString()} ac</strong>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">CONTAINMENT</span>
                <strong className="text-sm font-bold text-emerald-400">{selectedFire.containmentPct}%</strong>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">RADIATIVE POWER</span>
                <strong className="text-xs font-bold text-amber-400">{selectedFire.fireRadiativePowerMW} MW</strong>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">SPREAD RATE</span>
                <strong className="text-xs font-bold text-cyan-400">{selectedFire.spreadRateChPerHour} ch/hr</strong>
              </div>
            </div>

            {/* Microclimate Weather */}
            <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 text-[10px] mb-3 text-slate-300">
              <div className="text-slate-400 font-bold mb-1 flex items-center justify-between">
                <span>MICROCLIMATE OBSERVATION</span>
                <span className="text-amber-400">{selectedFire.flameLengthFt} FLAME LENGTH</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Temp: {selectedFire.weather.tempF}°F</span>
                <span>Wind: {selectedFire.weather.windMph} mph ({selectedFire.weather.windDir})</span>
                <span>RH: {selectedFire.weather.rhPct}%</span>
              </div>
            </div>

            {/* Committed Air Assets */}
            <div className="text-[10px]">
              <span className="text-slate-400 block mb-1">COMMITTED AIR ASSETS ({selectedFire.assignedAirframes.length}):</span>
              <div className="flex flex-wrap gap-1">
                {selectedFire.assignedAirframes.map((air, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded bg-cyan-950/70 border border-cyan-600/40 text-cyan-300 font-semibold"
                  >
                    {air}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Selected Resource Telemetry HUD Card (Bottom Overlay) */}
        {selectedResource && (
          <div className="absolute bottom-4 left-4 right-4 md:right-auto md:w-96 z-30 p-4 rounded-xl bg-slate-950/95 border border-cyan-500/60 backdrop-blur-xl shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between pb-2 border-b border-cyan-900/40 mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-cyan-950 border border-cyan-500/50 text-cyan-400">
                  <Plane className="w-4 h-4 text-cyan-300" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white tracking-wider uppercase">{selectedResource.callsign}</h4>
                  <p className="text-[10px] text-slate-400">{selectedResource.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {/* Focus Target Button */}
                <button
                  onClick={() => handleFocusCoords(selectedResource.lng, selectedResource.lat, 3.2)}
                  className="px-2 py-1 rounded-md bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                  title="Center map and zoom in onto this aircraft"
                >
                  <Target className="w-3 h-3 text-cyan-400" />
                  <span>FOCUS</span>
                </button>
                <button
                  onClick={() => setSelectedResourceId(null)}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] mb-3">
              <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">STATUS</span>
                <strong className="text-xs font-bold text-cyan-300">{selectedResource.status}</strong>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">SPEED / ALTITUDE</span>
                <strong className="text-xs font-bold text-white">
                  {selectedResource.speedKnots} kts · {selectedResource.altitudeFt?.toLocaleString() || 'SFC'} ft
                </strong>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">HEADING</span>
                <strong className="text-xs font-bold text-emerald-400">{selectedResource.heading}° TRUE</strong>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">FUEL LEVEL</span>
                <strong className="text-xs font-bold text-amber-400">{selectedResource.fuelPct}% REMAINING</strong>
              </div>
            </div>

            {/* Retardant Payload Bar */}
            <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 mb-2">
              <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>RETARDANT PAYLOAD (PHOS-CHEK)</span>
                <span className="text-cyan-400 font-bold">
                  {selectedResource.retardantGallons.toLocaleString()} / {selectedResource.capacityGallons.toLocaleString()} gal
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-sky-400 transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((selectedResource.retardantGallons / selectedResource.capacityGallons) * 100))}%`,
                  }}
                />
              </div>
            </div>

            {/* Mission Summary */}
            <div className="text-[10px] text-slate-300 bg-slate-900/40 p-2 rounded border border-slate-800/80">
              <span className="text-slate-500 block mb-0.5">CURRENT SORTIE MISSION:</span>
              <p>{selectedResource.missionSummary}</p>
            </div>
          </div>
        )}
      </div>

      {/* FOOTER TICKER: Live Dispatch Interagency Radio Traffic */}
      <div className="flex items-center justify-between gap-3 px-4 py-2 bg-slate-950 border-t border-cyan-500/20 text-xs">
        <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
          <span className="px-2 py-0.5 rounded bg-red-950/80 border border-red-500/50 text-red-400 text-[10px] font-bold shrink-0 flex items-center gap-1">
            <Radio className="w-3 h-3 text-red-400 animate-pulse" />
            <span>TAC-DISPATCH</span>
          </span>
          {dispatches.length > 0 ? (
            <span className="text-slate-300 text-[11px] font-mono truncate">
              <strong className="text-cyan-300 font-semibold">[{dispatches[0].callsign}]</strong>{' '}
              {dispatches[0].actionText} — Target:{' '}
              <span className="text-amber-400">{dispatches[0].incidentName}</span> (
              {dispatches[0].timestampLocal})
            </span>
          ) : (
            <span className="text-slate-500 text-[11px]">Monitoring 122.925 MHz Tactical Command Net...</span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 text-[10px] text-slate-400">
          <span>COORDINATES: WGS-84</span>
          <span className="text-slate-700">|</span>
          <span className="text-cyan-400 font-semibold">D3 V7 MERCATOR (ZOOM {Math.round(zoomTransform.k * 100)}%)</span>
        </div>
      </div>
    </div>
  );
};
