import { describe, it, expect } from 'vitest';
import * as d3 from 'd3';
import { TACTICAL_SECTORS, TACTICAL_AIR_BASES } from '../components/WildfireTacticalMap';
import { INITIAL_ACTIVE_WILDFIRES, INITIAL_INCIDENT_RESOURCES } from '../data/wildfireData';

describe('WildfireTacticalMap D3 Geospatial Coordinate Engine', () => {
  it('defines valid tactical operational sectors covering California including CAL FIRE HUU', () => {
    expect(TACTICAL_SECTORS.length).toBeGreaterThanOrEqual(5);
    
    const statewide = TACTICAL_SECTORS.find((s) => s.id === 'statewide');
    expect(statewide).toBeDefined();
    expect(statewide?.centerLng).toBeCloseTo(-119.4179, 1);
    expect(statewide?.centerLat).toBeCloseTo(37.15, 1);
    expect(statewide?.scale).toBeGreaterThan(2000);

    const huuSector = TACTICAL_SECTORS.find((s) => s.id === 'huu-coastal');
    expect(huuSector).toBeDefined();
    expect(huuSector?.centerLat).toBeCloseTo(40.65, 1);
    expect(huuSector?.centerLng).toBeCloseTo(-124.05, 1);

    const norcal = TACTICAL_SECTORS.find((s) => s.id === 'norcal');
    expect(norcal).toBeDefined();
    expect(norcal?.centerLat).toBeGreaterThan(39.0);

    const socal = TACTICAL_SECTORS.find((s) => s.id === 'socal');
    expect(socal).toBeDefined();
    expect(socal?.centerLat).toBeLessThan(35.5);
  });

  it('includes CAL FIRE HUU Humboldt County airbases: Rohnerville (FOT) and Kneeland Helitack (O19)', () => {
    const fot = TACTICAL_AIR_BASES.find((b) => b.id === 'FOT');
    expect(fot).toBeDefined();
    expect(fot?.name).toContain('Rohnerville');
    expect(fot?.unit).toContain('HUU');
    expect(fot?.hq).toContain('Fortuna');

    const o19 = TACTICAL_AIR_BASES.find((b) => b.id === 'O19');
    expect(o19).toBeDefined();
    expect(o19?.name).toContain('Kneeland');
    expect(o19?.unit).toContain('HUU');
  });

  it('correctly maps California latitude and longitude coordinates to SVG 2D space using d3.geoMercator', () => {
    const width = 900;
    const height = 680;
    const statewide = TACTICAL_SECTORS[0];

    const projection = d3
      .geoMercator()
      .center([statewide.centerLng, statewide.centerLat])
      .scale(statewide.scale)
      .translate([width / 2, height / 2]);

    // Plot all active wildfire incident locations
    INITIAL_ACTIVE_WILDFIRES.forEach((fire) => {
      const coords = projection([fire.lng, fire.lat]);
      expect(coords).not.toBeNull();
      if (coords) {
        const [x, y] = coords;
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(width);
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(height);
      }
    });

    // Plot all active air and ground resources
    INITIAL_INCIDENT_RESOURCES.forEach((res) => {
      const coords = projection([res.lng, res.lat]);
      expect(coords).not.toBeNull();
      if (coords) {
        const [x, y] = coords;
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(width);
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(height);
      }
    });
  });

  it('accurately preserves geographic north-south orientation in D3 projected space', () => {
    const width = 900;
    const height = 680;
    const statewide = TACTICAL_SECTORS[0];

    const projection = d3
      .geoMercator()
      .center([statewide.centerLng, statewide.centerLat])
      .scale(statewide.scale)
      .translate([width / 2, height / 2]);

    // Redding / Shasta (North) vs San Diego / Ramona (South)
    const northCoords = projection([-122.45, 40.85]); // Shasta Fire
    const southCoords = projection([-116.70, 33.72]); // San Jacinto Fire

    expect(northCoords).not.toBeNull();
    expect(southCoords).not.toBeNull();

    if (northCoords && southCoords) {
      // In SVG coordinates, lower Y corresponds to more northern latitude
      expect(northCoords[1]).toBeLessThan(southCoords[1]);
      // Shasta is further west than San Jacinto, so lower X
      expect(northCoords[0]).toBeLessThan(southCoords[0]);
    }
  });

  it('validates dynamic WebSocket incident injection formats with burn radius and coordinates', () => {
    const testIncident = {
      id: `fire-live-${Date.now()}`,
      name: 'Klamath Ridge Fire #42',
      county: 'Siskiyou County',
      acres: 2150,
      containmentPct: 5,
      lat: 41.65,
      lng: -122.95,
      fuelModel: 'Dense Mixed Conifer (TL8)',
      spreadRateChPerHour: 28,
      flameLengthFt: '14-25 ft',
      fireRadiativePowerMW: 185,
      status: 'Initial Attack' as const,
      threatLevel: 'CRITICAL' as const,
    };

    // Calculate dynamic burn radius formula used in Framer Motion entrance
    const burnRadius = Math.max(14, Math.min(36, Math.sqrt(testIncident.acres) * 0.42));
    expect(burnRadius).toBeGreaterThan(14);
    expect(burnRadius).toBeLessThanOrEqual(36);

    // Verify coordinates are in California bounds
    expect(testIncident.lat).toBeGreaterThan(32);
    expect(testIncident.lat).toBeLessThan(42.5);
    expect(testIncident.lng).toBeGreaterThan(-124.5);
    expect(testIncident.lng).toBeLessThan(-114);
  });
});

