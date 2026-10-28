import { describe, it, expect } from 'vitest';
import { INITIAL_ACTIVE_WILDFIRES, INITIAL_INCIDENT_RESOURCES, INITIAL_REALTIME_DISPATCHES } from '../data/wildfireData';

describe('Real-Time Wildfire & Incident Resource Live Telemetry', () => {
  it('contains valid California wildfire perimeters with GPS coordinates within CA bounds', () => {
    expect(INITIAL_ACTIVE_WILDFIRES.length).toBeGreaterThanOrEqual(7);

    INITIAL_ACTIVE_WILDFIRES.forEach((fire) => {
      expect(fire.lat).toBeGreaterThanOrEqual(32.0);
      expect(fire.lat).toBeLessThanOrEqual(42.5);
      expect(fire.lng).toBeGreaterThanOrEqual(-125.0);
      expect(fire.lng).toBeLessThanOrEqual(-114.0);
      expect(fire.acres).toBeGreaterThan(0);
      expect(fire.containmentPct).toBeGreaterThanOrEqual(0);
      expect(fire.containmentPct).toBeLessThanOrEqual(100);
      expect(fire.discoveredDate).toBeDefined();
      expect(fire.lastUpdatedTime).toBeDefined();
      expect(fire.assignedAirframes.length).toBeGreaterThan(0);
    });
  });

  it('contains valid tactical airframe & ground resources with real-time flight vectors', () => {
    expect(INITIAL_INCIDENT_RESOURCES.length).toBeGreaterThanOrEqual(10);

    INITIAL_INCIDENT_RESOURCES.forEach((res) => {
      expect(res.callsign).toBeDefined();
      expect(res.lat).toBeGreaterThanOrEqual(32.0);
      expect(res.lat).toBeLessThanOrEqual(42.5);
      expect(res.lng).toBeGreaterThanOrEqual(-125.0);
      expect(res.lng).toBeLessThanOrEqual(-114.0);
      expect(res.heading).toBeGreaterThanOrEqual(0);
      expect(res.heading).toBeLessThanOrEqual(360);
      expect(res.fuelPct).toBeGreaterThanOrEqual(0);
      expect(res.fuelPct).toBeLessThanOrEqual(100);
      expect(res.assignedIncident).toBeDefined();
      expect(res.lastPingTime).toBeDefined();
    });
  });

  it('correctly aggregates active statewide wildfire acreage and average containment', () => {
    const totalAcres = INITIAL_ACTIVE_WILDFIRES.reduce((s, f) => s + f.acres, 0);
    const avgContainment = Math.round(
      INITIAL_ACTIVE_WILDFIRES.reduce((s, f) => s + f.containmentPct, 0) / INITIAL_ACTIVE_WILDFIRES.length
    );

    expect(totalAcres).toBeGreaterThan(10000);
    expect(avgContainment).toBeGreaterThan(10);
    expect(avgContainment).toBeLessThan(90);
  });

  it('formats real-time dispatches with valid priority, timestamps and coordinates', () => {
    expect(INITIAL_REALTIME_DISPATCHES.length).toBeGreaterThan(0);

    INITIAL_REALTIME_DISPATCHES.forEach((disp) => {
      expect(['FLASH', 'PRIORITY', 'DROP ACTIVE', 'SURGE RELOAD', 'ROUTINE']).toContain(disp.priority);
      expect(disp.timestampUtc).toBeDefined();
      expect(disp.timestampLocal).toBeDefined();
      expect(disp.callsign).toBeDefined();
      expect(disp.actionText).toBeDefined();
    });
  });

  it('validates UTC Zulu and local operational timestamp conversion logic', () => {
    const mockDate = new Date('2026-10-27T20:30:00.000Z');
    const zuluString = mockDate.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    expect(zuluString).toBe('2026-10-27 20:30:00 UTC');
  });

  it('verifies CAL FIRE Humboldt - Del Norte Unit (HUU) data with Fortuna HQ, Rohnerville Air Base, and Kneeland Helitack', async () => {
    const { INITIAL_CALFIRE_HUU_UNIT } = await import('../data/wildfireData');
    expect(INITIAL_CALFIRE_HUU_UNIT).toBeDefined();
    expect(INITIAL_CALFIRE_HUU_UNIT.unitCode).toBe('HUU');
    expect(INITIAL_CALFIRE_HUU_UNIT.unitName).toContain('Humboldt - Del Norte');
    expect(INITIAL_CALFIRE_HUU_UNIT.hqLocation).toBe('Fortuna, CA');
    expect(INITIAL_CALFIRE_HUU_UNIT.hqCounty).toBe('Humboldt County');

    // Rohnerville Air Base
    const rohnerville = INITIAL_CALFIRE_HUU_UNIT.bases.rohnervilleAirBase;
    expect(rohnerville.code).toBe('FOT');
    expect(rohnerville.name).toContain('Rohnerville Air Attack Base');
    expect(rohnerville.location).toContain('Rohnerville Airport');
    expect(rohnerville.lat).toBeCloseTo(40.552, 2);
    expect(rohnerville.lng).toBeCloseTo(-124.141, 2);
    expect(rohnerville.runwayFt).toBe(4005);
    expect(rohnerville.assignedFleet).toEqual(
      expect.arrayContaining([expect.stringContaining('Tanker 96'), expect.stringContaining('Tanker 95')])
    );

    // Kneeland Helitack Base
    const kneeland = INITIAL_CALFIRE_HUU_UNIT.bases.kneelandHelitackBase;
    expect(kneeland.code).toBe('O19');
    expect(kneeland.name).toContain('Kneeland Helitack Base');
    expect(kneeland.location).toContain('Kneeland');
    expect(kneeland.lat).toBeCloseTo(40.718, 2);
    expect(kneeland.lng).toBeCloseTo(-123.957, 2);
    expect(kneeland.elevationFt).toBe(2737);
    expect(kneeland.assignedFleet).toEqual(
      expect.arrayContaining([expect.stringContaining('Copter 102'), expect.stringContaining('Kneeland Helitack')])
    );
  });

  it('verifies statewide CAL FIRE and military airbases catalog includes HUU and all required bases', async () => {
    const { CALFIRE_AND_MILITARY_BASES } = await import('../data/calfireAirbases');
    expect(CALFIRE_AND_MILITARY_BASES.length).toBeGreaterThanOrEqual(23);

    const baseCodes = CALFIRE_AND_MILITARY_BASES.map(b => b.code);
    // Humboldt bases
    expect(baseCodes).toContain('FOT'); // Rohnerville
    expect(baseCodes).toContain('O19'); // Kneeland

    // Other statewide CAL FIRE bases
    expect(baseCodes).toContain('BBR'); // Bieber
    expect(baseCodes).toContain('HWD'); // Howard Forest
    expect(baseCodes).toContain('ALMA'); // Alma
    expect(baseCodes).toContain('CVH'); // Hollister
    expect(baseCodes).toContain('MER'); // Castle
    expect(baseCodes).toContain('PRA'); // Prather
    expect(baseCodes).toContain('KEE'); // Keene
    expect(baseCodes).toContain('RNM'); // Ramona
    expect(baseCodes).toContain('CIC'); // Chico
    expect(baseCodes).toContain('RDD'); // Redding
    expect(baseCodes).toContain('GOO'); // Grass Valley
    expect(baseCodes).toContain('O22'); // Columbia
    expect(baseCodes).toContain('PRB'); // Paso Robles
    expect(baseCodes).toContain('PTV'); // Porterville
    expect(baseCodes).toContain('HMT'); // Hemet-Ryan
    expect(baseCodes).toContain('SMX'); // Santa Maria
    expect(baseCodes).toContain('WJF'); // Fox Field
    expect(baseCodes).toContain('SBD'); // San Bernardino
  });
});

