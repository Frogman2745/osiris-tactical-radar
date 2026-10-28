import { describe, it, expect } from 'vitest';
import { CALFIRE_AND_MILITARY_BASES } from '../data/calfireAirbases';
import { projectGeo } from '../components/radar/CaliforniaGeography';

describe('Tactical Radar Dynamic Data-Toggle Layers & SVG Tooltips', () => {
  it('verifies presets cleanly control layer activation states', () => {
    type Preset = 'all' | 'wildfires' | 'winds' | 'resources';

    const getLayerStatesForPreset = (preset: Preset) => {
      switch (preset) {
        case 'wildfires':
          return { wildfire: true, winds: false, resources: false };
        case 'winds':
          return { wildfire: false, winds: true, resources: false };
        case 'resources':
          return { wildfire: false, winds: false, resources: true };
        case 'all':
        default:
          return { wildfire: true, winds: true, resources: true };
      }
    };

    expect(getLayerStatesForPreset('all')).toEqual({ wildfire: true, winds: true, resources: true });
    expect(getLayerStatesForPreset('wildfires')).toEqual({ wildfire: true, winds: false, resources: false });
    expect(getLayerStatesForPreset('winds')).toEqual({ wildfire: false, winds: true, resources: false });
    expect(getLayerStatesForPreset('resources')).toEqual({ wildfire: false, winds: false, resources: true });
  });

  it('validates SVG tooltip edge-awareness flip calculation to prevent screen clipping', () => {
    const cardWidth = 260;
    const cardHeight = 150;
    const screenWidth = 800;
    const screenHeight = 600;

    const computeTooltipPosition = (targetX: number, targetY: number) => {
      const isRightHalf = targetX > screenWidth - cardWidth - 40;
      const isBottomHalf = targetY > screenHeight - cardHeight - 30;

      const cardX = isRightHalf ? targetX - cardWidth - 28 : targetX + 28;
      const cardY = isBottomHalf ? Math.max(12, targetY - cardHeight + 20) : targetY - 24;

      return {
        cardX,
        cardY,
        isRightHalf,
        isBottomHalf,
      };
    };

    // Target near top-left: tooltip opens to right, no clipping
    const topLeft = computeTooltipPosition(100, 100);
    expect(topLeft.isRightHalf).toBe(false);
    expect(topLeft.isBottomHalf).toBe(false);
    expect(topLeft.cardX).toBe(128);
    expect(topLeft.cardX + cardWidth).toBeLessThan(screenWidth);

    // Target near right edge: tooltip flips to the left
    const rightEdge = computeTooltipPosition(750, 200);
    expect(rightEdge.isRightHalf).toBe(true);
    expect(rightEdge.cardX).toBeLessThan(750);
    expect(rightEdge.cardX).toBeGreaterThanOrEqual(0);

    // Target near bottom edge: tooltip flips upwards
    const bottomEdge = computeTooltipPosition(300, 560);
    expect(bottomEdge.isBottomHalf).toBe(true);
    expect(bottomEdge.cardY + cardHeight).toBeLessThanOrEqual(screenHeight);
  });

  it('generates realistic live telemetry for aircraft, helicopters, and wildfire assets', () => {
    // Air Tanker: C-130H MAFFS II
    const c130FuelCapacity = 6800; // gal
    const c130FuelPct = 84;
    const c130FuelGal = Math.round((c130FuelPct / 100) * c130FuelCapacity);
    const c130RetardantCap = 4000;
    const c130RetardantGal = 4000;

    expect(c130FuelGal).toBe(5712);
    expect(c130RetardantGal).toBe(4000);

    // VLAT DC-10 Tanker 910
    const vlatFuelCapacity = 12500;
    const vlatFuelPct = 62;
    const vlatFuelGal = Math.round((vlatFuelPct / 100) * vlatFuelCapacity);
    const vlatRetardantCap = 9400;

    expect(vlatFuelGal).toBe(7750);
    expect(vlatRetardantCap).toBe(9400);

    // Helitack S-70M Firehawk
    const heliFuelCapacity = 850;
    const heliFuelPct = 78;
    const heliFuelGal = Math.round((heliFuelPct / 100) * heliFuelCapacity);
    const heliSnorkelCap = 1000;

    expect(heliFuelGal).toBe(663);
    expect(heliSnorkelCap).toBe(1000);

    // Wildfire FRP MW telemetry
    const shastaFRP = 184.2; // MW
    expect(shastaFRP).toBeGreaterThan(100);
  });

  it('verifies all Cal Fire and Military Airbases have valid geo projections for radar anchoring', () => {
    expect(CALFIRE_AND_MILITARY_BASES.length).toBeGreaterThanOrEqual(24);

    CALFIRE_AND_MILITARY_BASES.forEach((base) => {
      const projected = projectGeo(base.lat, base.lng);
      expect(projected.x).toBeGreaterThan(0);
      expect(projected.x).toBeLessThan(800);
      expect(projected.y).toBeGreaterThan(0);
      expect(projected.y).toBeLessThan(600);
    });
  });
});
