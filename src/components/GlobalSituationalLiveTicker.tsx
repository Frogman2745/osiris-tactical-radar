import React, { useState, useMemo } from 'react';
import { 
  Radio, 
  Flame, 
  Plane, 
  Clock, 
  Compass, 
  Maximize2, 
  X, 
  Search, 
  Filter, 
  ChevronRight, 
  Play, 
  Pause, 
  RefreshCw, 
  ExternalLink,
  ShieldAlert,
  Shield,
  Navigation,
  Wind,
  Gauge,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Zap
} from 'lucide-react';
import { useLiveWildfire } from '../context/LiveWildfireContext';
import { NavigationTab } from '../types';

interface GlobalSituationalLiveTickerProps {
  onNavigateTab?: (tab: NavigationTab) => void;
  onFocusAssetOnMap?: (callsignOrId: string) => void;
}

export const GlobalSituationalLiveTicker: React.FC<GlobalSituationalLiveTickerProps> = ({
  onNavigateTab,
  onFocusAssetOnMap,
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
    isLiveDrawerOpen,
    setIsLiveDrawerOpen,
    isLiveFeedPaused,
    setIsLiveFeedPaused,
    triggerManualDispatch,
    huuUnit,
    triggerBaseDispatch,
  } = useLiveWildfire();

  const [activeDrawerTab, setActiveDrawerTab] = useState<'fires' | 'resources' | 'feed' | 'huu_unit'>('fires');
  const [filterCategory, setFilterCategory] = useState<'all' | 'air_tanker' | 'helicopter' | 'recon_lead' | 'ground_strike_team'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const latestDispatch = dispatches[0] || null;

  // Filtered resources
  const filteredResources = useMemo(() => {
    return resources.filter((res) => {
      const matchesCategory = filterCategory === 'all' || res.category === filterCategory;
      const matchesSearch = searchQuery === '' || 
        res.callsign.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.assignedIncident.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.currentBase.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [resources, filterCategory, searchQuery]);

  // Filtered wildfires
  const filteredWildfires = useMemo(() => {
    return wildfires.filter((fire) => {
      if (!searchQuery) return true;
      return fire.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fire.county.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fire.status.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [wildfires, searchQuery]);

  const handleOpenOnMap = (callsignOrId: string) => {
    setIsLiveDrawerOpen(false);
    if (onFocusAssetOnMap) {
      onFocusAssetOnMap(callsignOrId);
    }
    if (onNavigateTab) {
      onNavigateTab('predictive-bi');
    }
  };

  return (
    <>
      {/* 1. PERSISTENT GLOBAL TOP SITUATIONAL TICKER (VISIBLE ACROSS ALL PAGES) */}
      <section 
        aria-label="Real-time incident & operational resource situational feed"
        className="w-full bg-slate-950/95 border-b border-cyan-900/50 backdrop-blur-md sticky top-14 z-30 shadow-lg text-xs font-mono"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-col md:flex-row items-center justify-between gap-2.5">
          
          {/* LEFT: LIVE DATE & CLOCKS (ZULU UTC + LOCAL PACIFIC) */}
          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-cyan-950/70 border border-cyan-800 text-cyan-300 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping shrink-0" />
              <span className="text-[10px] font-bold tracking-wider text-cyan-200 uppercase">
                LIVE OPS TIME
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-white font-bold tabular-nums text-[11px]" title="Zulu / UTC Operational Time">
                {liveTimeUtc}
              </span>
              <span className="text-slate-500">/</span>
              <span className="text-cyan-300 font-semibold tabular-nums text-[11px]" title="Pacific Operational Time">
                {liveTimeLocal}
              </span>
            </div>

            <div className="hidden lg:flex items-center gap-2 px-2 py-0.5 rounded bg-slate-900/80 border border-slate-800 text-[10px] text-slate-300">
              <span className="text-slate-500">{liveDate}</span>
              <span className="text-slate-600">·</span>
              <span className="text-amber-400 font-bold">{wildfires.length} Active Wildfires</span>
              <span className="text-slate-600">·</span>
              <span className="text-emerald-400 font-bold">{activeAirframesCount} Airframes On-Station</span>
            </div>
          </div>

          {/* CENTER: STREAMING INCIDENT DISPATCH CAROUSEL / TICKER */}
          <div className="flex-1 min-w-0 max-w-2xl px-2 w-full md:w-auto">
            {latestDispatch ? (
              <div 
                onClick={() => setIsLiveDrawerOpen(true)}
                className="flex items-center gap-2.5 p-1.5 px-3 rounded-lg bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/50 cursor-pointer transition-all group overflow-hidden"
                title="Click to view live situational incident feed"
              >
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 tracking-wide ${
                  latestDispatch.priority === 'FLASH' ? 'bg-red-950 text-red-300 border border-red-700 animate-pulse' :
                  latestDispatch.priority === 'DROP ACTIVE' ? 'bg-amber-950 text-amber-300 border border-amber-700' :
                  latestDispatch.priority === 'PRIORITY' ? 'bg-cyan-950 text-cyan-300 border border-cyan-700' :
                  'bg-slate-800 text-slate-300 border border-slate-700'
                }`}>
                  {latestDispatch.priority}
                </span>

                <div className="truncate text-[11px] text-slate-200 flex-1">
                  <strong className="text-cyan-300 font-bold">{latestDispatch.callsign}:</strong>{' '}
                  <span className="text-slate-300">{latestDispatch.actionText}</span>
                </div>

                <div className="text-[10px] text-slate-400 shrink-0 flex items-center gap-1 group-hover:text-cyan-300 transition-colors">
                  <Clock className="w-3 h-3" />
                  <span>{latestDispatch.timestampLocal}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            ) : (
              <div className="text-slate-500 italic text-[11px]">
                Awaiting telemetry stream sync...
              </div>
            )}
          </div>

          {/* RIGHT: LIVE DRAWER TOGGLE & CONTROLS */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsLiveDrawerOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-red-500/20 via-orange-500/20 to-amber-500/20 hover:from-red-500/30 hover:to-amber-500/30 text-amber-200 border border-amber-500/40 hover:border-amber-400 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm"
              title="Open California Wildfires & Incident Resources War Room"
            >
              <Flame className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
              <span>LIVE INCIDENT & RESOURCE ROSTER</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </button>

            {onNavigateTab && (
              <button
                onClick={() => onNavigateTab('predictive-bi')}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-cyan-950/80 text-cyan-300 border border-slate-800 hover:border-cyan-700 rounded-lg text-xs font-medium transition-all cursor-pointer"
                title="Go to Tactical Map & Predictive SLAs"
              >
                <Compass className="w-3.5 h-3.5 text-cyan-400" />
                <span>Tac Map</span>
              </button>
            )}

            <button
              onClick={() => setIsLiveFeedPaused(!isLiveFeedPaused)}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 cursor-pointer transition-colors"
              title={isLiveFeedPaused ? 'Resume live simulation stream' : 'Pause live simulation stream'}
            >
              {isLiveFeedPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
          </div>

        </div>
      </section>

      {/* 2. EXPANDABLE SLIDE-OUT / MODAL: OSIRIS REAL-TIME SITUATIONAL COMMAND CENTER */}
      {isLiveDrawerOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="situational-war-room-title"
        >
          <div className="w-full max-w-6xl max-h-[92vh] flex flex-col bg-slate-950 border border-cyan-800/80 rounded-2xl shadow-2xl overflow-hidden font-mono text-xs">
            
            {/* MODAL HEADER */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 border-b border-slate-800 bg-slate-900/95">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-950/80 border border-orange-500/60 flex items-center justify-center text-orange-400 shadow-inner">
                  <Flame className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 id="situational-war-room-title" className="text-base sm:text-lg font-bold text-white tracking-wide">
                      PACIFIC WILDFIRES & INCIDENT RESOURCES COMMAND
                    </h2>
                    <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-700 text-emerald-300 font-bold text-[10px]">
                      LIVE REAL-TIME FEED
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                    <span>ZULU UTC: <strong className="text-white">{liveTimeUtc}</strong></span>
                    <span>·</span>
                    <span>LOCAL: <strong className="text-cyan-300">{liveTimeLocal}</strong></span>
                    <span>·</span>
                    <span>{liveDate}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => triggerManualDispatch()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/80 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-600 text-xs font-bold transition-all cursor-pointer"
                  title="Inject simulated priority tactical dispatch event"
                >
                  <Zap className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Simulate Tactical Scramble</span>
                </button>

                <button
                  onClick={() => setIsLiveDrawerOpen(false)}
                  className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 cursor-pointer transition-colors"
                  title="Close situational feed drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* TAB SELECTOR & SEARCH BAR */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:px-5 bg-slate-950 border-b border-slate-900">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveDrawerTab('fires')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    activeDrawerTab === 'fires'
                      ? 'bg-orange-500/20 text-orange-300 border border-orange-500/60 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                  }`}
                >
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span>Active Wildfires ({wildfires.length})</span>
                </button>

                <button
                  onClick={() => setActiveDrawerTab('resources')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    activeDrawerTab === 'resources'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/60 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                  }`}
                >
                  <Plane className="w-4 h-4 text-cyan-400" />
                  <span>Incident Resources ({resources.length})</span>
                </button>

                <button
                  onClick={() => setActiveDrawerTab('feed')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    activeDrawerTab === 'feed'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/60 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                  }`}
                >
                  <Radio className="w-4 h-4 text-sky-400" />
                  <span>Live Radio Dispatches ({dispatches.length})</span>
                </button>

                <button
                  onClick={() => setActiveDrawerTab('huu_unit')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    activeDrawerTab === 'huu_unit'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/60 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                  }`}
                >
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>HUU Unit Fortuna ({huuUnit.totalSortiesToday} Sorties)</span>
                </button>
              </div>

              {/* SEARCH INPUT */}
              <div className="relative min-w-[240px]">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search fire, callsign, base, county..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* TAB CONTENT VIEWPORT */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              
              {/* TAB 1: ACTIVE WILDFIRES */}
              {activeDrawerTab === 'fires' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-slate-900/60 border border-slate-800 rounded-xl">
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Total Active Burn</span>
                      <strong className="text-base text-white">{totalAcres.toLocaleString()} Acres</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Average Containment</span>
                      <strong className="text-base text-emerald-400">{averageContainment}% Contained</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Air Tankers Committed</span>
                      <strong className="text-base text-cyan-300">{activeAirframesCount} Sorties</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Primary Threat Level</span>
                      <strong className="text-base text-red-400">CRITICAL (Red Flag)</strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredWildfires.map((fire) => (
                      <div
                        key={fire.id}
                        className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-orange-500/50 transition-all flex flex-col justify-between gap-3 shadow-md"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping" />
                              <h3 className="font-bold text-white text-sm">{fire.name}</h3>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              fire.threatLevel === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-700' :
                              fire.threatLevel === 'HIGH' ? 'bg-orange-950 text-orange-300 border border-orange-700' :
                              'bg-amber-950 text-amber-300 border border-amber-700'
                            }`}>
                              {fire.threatLevel} · {fire.status}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-400 flex items-center gap-2 mb-2">
                            <MapPin className="w-3.5 h-3.5 text-slate-500" />
                            <span>{fire.county}</span>
                            <span>·</span>
                            <span className="text-cyan-300 font-bold">
                              {fire.lat.toFixed(4)}°N, {fire.lng.toFixed(4)}°W
                            </span>
                          </div>

                          {/* Containment Bar */}
                          <div className="space-y-1 mb-3">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="text-slate-400">Containment: {fire.containmentPct}%</span>
                              <span className="text-white font-bold">{fire.acres.toLocaleString()} Acres</span>
                            </div>
                            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-orange-500 to-emerald-400 rounded-full transition-all duration-500"
                                style={{ width: `${fire.containmentPct}%` }}
                              />
                            </div>
                          </div>

                          {/* Telemetry Grid */}
                          <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-950/80 p-2.5 rounded-lg border border-slate-900 mb-2">
                            <div>
                              <span className="text-slate-500 block">SPREAD RATE:</span>
                              <strong className="text-slate-200">{fire.spreadRateChPerHour} ch/hr ({fire.flameLengthFt})</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">RADIATIVE POWER:</span>
                              <strong className="text-amber-300">{fire.fireRadiativePowerMW} MW (FIRMS)</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">WEATHER / WIND:</span>
                              <strong className="text-slate-200">{fire.weather.tempF}°F · {fire.weather.windMph}mph {fire.weather.windDir} · {fire.weather.rhPct}% RH</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">ASSIGNED ASSETS:</span>
                              <strong className="text-cyan-300">{fire.assignedAirframes.join(', ')}</strong>
                            </div>
                          </div>

                          <div className="text-[10px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-800/80">
                            <span>Discovered: {fire.discoveredDate}</span>
                            <span className="text-cyan-400">Last Telemetry: {liveTimeLocal}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2">
                          <button
                            onClick={() => handleOpenOnMap(fire.name)}
                            className="flex items-center gap-1.5 px-3 py-1 rounded bg-slate-800 hover:bg-cyan-950 text-slate-300 hover:text-cyan-300 border border-slate-700 hover:border-cyan-500 text-xs transition-colors cursor-pointer"
                          >
                            <Compass className="w-3.5 h-3.5" />
                            <span>View on Tactical Map</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: INCIDENT RESOURCES ROSTER */}
              {activeDrawerTab === 'resources' && (
                <div className="space-y-4">
                  {/* Category Filter Pills */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[
                      { id: 'all', label: 'All Resources' },
                      { id: 'air_tanker', label: 'VLAT & LAT Air Tankers' },
                      { id: 'helicopter', label: 'Helitack & Helitankers' },
                      { id: 'recon_lead', label: 'Air Attack & Lead Planes' },
                      { id: 'ground_strike_team', label: 'Ground Strike Teams' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setFilterCategory(cat.id as any)}
                        className={`px-3 py-1 rounded-lg text-[11px] font-mono transition-all cursor-pointer border ${
                          filterCategory === cat.id
                            ? 'bg-cyan-950 border-cyan-400 text-cyan-300 shadow-sm'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {filteredResources.map((res) => (
                      <div
                        key={res.id}
                        className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/60 transition-all flex flex-col justify-between gap-2.5 shadow-md"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2">
                              <Plane className="w-4 h-4 text-cyan-400" />
                              <strong className="text-white text-sm">{res.callsign}</strong>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                              res.status === 'Retardant Drop' ? 'bg-amber-950 text-amber-300 border border-amber-700' :
                              res.status === 'Initial Attack' ? 'bg-red-950 text-red-300 border border-red-700' :
                              res.status === 'In Flight' ? 'bg-cyan-950 text-cyan-300 border border-cyan-700' :
                              'bg-slate-800 text-slate-300'
                            }`}>
                              {res.status}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-300 mb-1 font-semibold">{res.name}</div>
                          <div className="text-[10px] text-slate-400 mb-2">Base: {res.currentBase}</div>

                          {/* Coordinates and Heading */}
                          <div className="p-2 rounded bg-black/60 border border-slate-900 text-[10px] space-y-1 mb-2">
                            <div className="flex justify-between">
                              <span className="text-slate-500">LIVE GPS:</span>
                              <span className="text-cyan-300 font-bold tabular-nums">
                                {res.lat.toFixed(4)}°N, {res.lng.toFixed(4)}°W
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">ALT / SPEED:</span>
                              <span className="text-slate-200">
                                {(res.altitudeFt || 0).toLocaleString()} ft · {res.speedKnots} kts · {res.heading}° HDG
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">PAYLOAD / RETARDANT:</span>
                              <span className="text-amber-300 font-bold">
                                {(res.retardantGallons || 0).toLocaleString()} / {(res.capacityGallons || 0).toLocaleString()} Gal
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">ASSIGNED FIRE:</span>
                              <span className="text-orange-400 font-semibold truncate max-w-[170px]">
                                {res.assignedIncident}
                              </span>
                            </div>
                          </div>

                          <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                            {res.missionSummary}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[10px]">
                          <span className="text-slate-500">Telemetry Ping: {liveTimeLocal}</span>
                          <button
                            onClick={() => handleOpenOnMap(res.callsign)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 hover:border-cyan-500 transition-colors cursor-pointer"
                          >
                            <Compass className="w-3 h-3" />
                            <span>Map Pin</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: LIVE RADIO DISPATCHES */}
              {activeDrawerTab === 'feed' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-[11px] text-slate-400">
                    <span>Streaming Tactical Command Transmissions (CAL FIRE Northern / Southern Ops & USFS)</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Live Synchronized Link
                    </span>
                  </div>

                  <div className="space-y-2 font-mono">
                    {dispatches.map((disp) => (
                      <div
                        key={disp.id}
                        className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-start sm:items-center gap-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 uppercase tracking-wider ${
                            disp.priority === 'FLASH' ? 'bg-red-950 text-red-300 border border-red-700 animate-pulse' :
                            disp.priority === 'DROP ACTIVE' ? 'bg-amber-950 text-amber-300 border border-amber-700' :
                            disp.priority === 'PRIORITY' ? 'bg-cyan-950 text-cyan-300 border border-cyan-700' :
                            'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}>
                            {disp.priority}
                          </span>

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-white font-bold">{disp.callsign}</span>
                              <span className="text-slate-500">({disp.assetName})</span>
                              <span className="text-slate-600">→</span>
                              <span className="text-orange-400 font-semibold">{disp.incidentName}</span>
                            </div>
                            <p className="text-slate-300 text-[11px] mt-0.5">{disp.actionText}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto text-[10px] text-slate-400">
                          {disp.lat !== undefined && disp.lng !== undefined && (
                            <span className="text-cyan-400 hidden md:inline">
                              [{disp.lat.toFixed(2)}°N, {disp.lng.toFixed(2)}°W]
                            </span>
                          )}
                          <span className="text-slate-300 font-bold">{disp.timestampLocal}</span>
                          <button
                            onClick={() => handleOpenOnMap(disp.callsign)}
                            className="p-1 px-2 rounded bg-slate-800 hover:bg-cyan-950 text-slate-300 hover:text-cyan-300 border border-slate-700 cursor-pointer"
                            title="Focus on map"
                          >
                            Track
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: CAL FIRE HUU UNIT (FORTUNA HQ, ROHNERVILLE AAB & KNEELAND HELITACK) */}
              {activeDrawerTab === 'huu_unit' && (
                <div className="space-y-4">
                  {/* HUU Unit Header Banner */}
                  <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-950 border border-emerald-500/40">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-emerald-900/60 border border-emerald-500/50 text-emerald-300">
                          <Shield className="w-6 h-6 text-emerald-400" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-white tracking-wide">{huuUnit.unitName} ({huuUnit.unitCode})</h3>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-700">
                              {huuUnit.operationalStatus}
                            </span>
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-800 text-slate-300">
                              {huuUnit.readinessLevel}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 mt-0.5">
                            Unit HQ: <strong className="text-emerald-300">{huuUnit.hqLocation}</strong> · Humboldt & Del Norte Counties · ECC: {huuUnit.emergencyCommandCenterPhone}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => triggerBaseDispatch('FOT')}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-600/60 text-emerald-300 text-xs font-bold transition-all cursor-pointer"
                          title="Scramble initial attack S-2T from Rohnerville Air Base"
                        >
                          <Zap className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Scramble Rohnerville S-2T</span>
                        </button>
                        <button
                          onClick={() => triggerBaseDispatch('O19')}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950 hover:bg-cyan-900 border border-cyan-600/60 text-cyan-300 text-xs font-bold transition-all cursor-pointer"
                          title="Deploy Kneeland Helitack Firehawk and rappel crew"
                        >
                          <Navigation className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Deploy Kneeland Firehawk</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pt-3 border-t border-emerald-900/40 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">JURISDICTION</span>
                        <strong className="text-white font-mono">{huuUnit.jurisdictionAcres.toLocaleString()} Acres</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">ACTIVE FIRES IN UNIT</span>
                        <strong className="text-orange-400 font-mono">{huuUnit.activeFiresCount} Incident ({huuUnit.activeIncidents[0]})</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">STATIONED AIRCRAFT</span>
                        <strong className="text-cyan-300 font-mono">{huuUnit.assignedAircraft.length} Airframes</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">SORTIES TODAY</span>
                        <strong className="text-emerald-300 font-mono">{huuUnit.totalSortiesToday} Sorties</strong>
                      </div>
                    </div>
                  </div>

                  {/* Dual Base Status Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Rohnerville Air Attack Base */}
                    <div className="p-4 rounded-xl bg-slate-900/90 border border-emerald-500/50 shadow-lg space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                            <h4 className="text-xs font-bold text-white tracking-wider uppercase">
                              {huuUnit.bases.rohnervilleAirBase.name} ({huuUnit.bases.rohnervilleAirBase.code})
                            </h4>
                          </div>
                          <p className="text-[11px] text-slate-400">{huuUnit.bases.rohnervilleAirBase.location}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-700">
                          {huuUnit.bases.rohnervilleAirBase.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-[11px]">
                        <div className="p-2 rounded bg-slate-950/80 border border-slate-800">
                          <span className="text-slate-400 text-[10px] block">FACILITY</span>
                          <span className="font-semibold text-white">{huuUnit.bases.rohnervilleAirBase.facilityType}</span>
                        </div>
                        <div className="p-2 rounded bg-slate-950/80 border border-slate-800">
                          <span className="text-slate-400 text-[10px] block">RUNWAY / ELEV</span>
                          <span className="font-semibold text-cyan-300">4,005' · 394' MSL</span>
                        </div>
                        <div className="p-2 rounded bg-slate-950/80 border border-slate-800">
                          <span className="text-slate-400 text-[10px] block">PITS OCCUPIED</span>
                          <span className="font-semibold text-emerald-300">1 of 2 Loading Pits</span>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-300">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Phos-Chek Slurry Storage:</span>
                          <span className="font-mono text-amber-300 font-semibold">{huuUnit.bases.rohnervilleAirBase.currentMixGal.toLocaleString()} / {huuUnit.bases.rohnervilleAirBase.retardantStorageGal.toLocaleString()} gal</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Avg Pit Turnaround:</span>
                          <span className="font-mono text-emerald-300 font-semibold">{huuUnit.bases.rohnervilleAirBase.turnaroundAvgMin} min</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Assigned Fleet:</span>
                          <span className="text-cyan-300 font-mono text-[11px]">{huuUnit.bases.rohnervilleAirBase.assignedFleet.join(', ')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Weather & Wind:</span>
                          <span>{huuUnit.bases.rohnervilleAirBase.weather.tempF}°F · {huuUnit.bases.rohnervilleAirBase.weather.windKts} kts {huuUnit.bases.rohnervilleAirBase.weather.windDir} · RH {huuUnit.bases.rohnervilleAirBase.weather.rhPct}%</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 font-mono">{huuUnit.bases.rohnervilleAirBase.radioFrequency}</span>
                        <button
                          onClick={() => handleOpenOnMap('TANKER-96')}
                          className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-emerald-950 text-slate-300 hover:text-emerald-300 border border-slate-700 text-[11px] cursor-pointer transition-colors"
                        >
                          <Compass className="w-3 h-3" />
                          <span>Track on Tac Map</span>
                        </button>
                      </div>
                    </div>

                    {/* Kneeland Helitack Base */}
                    <div className="p-4 rounded-xl bg-slate-900/90 border border-emerald-500/50 shadow-lg space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                            <h4 className="text-xs font-bold text-white tracking-wider uppercase">
                              {huuUnit.bases.kneelandHelitackBase.name} ({huuUnit.bases.kneelandHelitackBase.code})
                            </h4>
                          </div>
                          <p className="text-[11px] text-slate-400">{huuUnit.bases.kneelandHelitackBase.location}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-700">
                          {huuUnit.bases.kneelandHelitackBase.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-[11px]">
                        <div className="p-2 rounded bg-slate-950/80 border border-slate-800">
                          <span className="text-slate-400 text-[10px] block">FACILITY</span>
                          <span className="font-semibold text-white">{huuUnit.bases.kneelandHelitackBase.facilityType}</span>
                        </div>
                        <div className="p-2 rounded bg-slate-950/80 border border-slate-800">
                          <span className="text-slate-400 text-[10px] block">HELIPAD / ELEV</span>
                          <span className="font-semibold text-cyan-300">Ridge · 2,737' MSL</span>
                        </div>
                        <div className="p-2 rounded bg-slate-950/80 border border-slate-800">
                          <span className="text-slate-400 text-[10px] block">PITS OCCUPIED</span>
                          <span className="font-semibold text-emerald-300">1 of 2 Helipads</span>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-300">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Suppressant Water Reserve:</span>
                          <span className="font-mono text-cyan-300 font-semibold">{huuUnit.bases.kneelandHelitackBase.currentMixGal.toLocaleString()} / {huuUnit.bases.kneelandHelitackBase.retardantStorageGal.toLocaleString()} gal</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Snorkel Dip Turnaround:</span>
                          <span className="font-mono text-emerald-300 font-semibold">{huuUnit.bases.kneelandHelitackBase.turnaroundAvgMin} min</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Assigned Fleet:</span>
                          <span className="text-cyan-300 font-mono text-[11px]">{huuUnit.bases.kneelandHelitackBase.assignedFleet.join(', ')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Mountain Weather:</span>
                          <span>{huuUnit.bases.kneelandHelitackBase.weather.tempF}°F · {huuUnit.bases.kneelandHelitackBase.weather.windKts} kts {huuUnit.bases.kneelandHelitackBase.weather.windDir} · RH {huuUnit.bases.kneelandHelitackBase.weather.rhPct}%</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 font-mono">{huuUnit.bases.kneelandHelitackBase.radioFrequency}</span>
                        <button
                          onClick={() => handleOpenOnMap('COPTER-102')}
                          className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-cyan-950 text-slate-300 hover:text-cyan-300 border border-slate-700 text-[11px] cursor-pointer transition-colors"
                        >
                          <Compass className="w-3 h-3" />
                          <span>Track on Tac Map</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* MODAL FOOTER */}
            <div className="p-3 sm:px-5 border-t border-slate-900 bg-slate-900/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Synchronized with CAL FIRE North & South Ops, FAA DO-260B ADS-B Telemetry and NASA FIRMS Satellite Feeds</span>
              </div>
              <div className="flex items-center gap-2">
                <span>Showing 8 Active Wildfire Zones & 13 Assigned Response Assets</span>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
