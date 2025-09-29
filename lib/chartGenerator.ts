// Psychrometric Chart Data Generation Module
// Generates all the lines and curves for the psychrometric chart

import {
  saturationPressure,
  humidityRatio,
  enthalpy,
  specificVolume,
  dewPointTemperature,
  wetBulbTemperature,
  CONSTANTS,
} from './psychrometric';

export interface ChartPoint {
  x: number; // Dry bulb temperature (°C)
  y: number; // Humidity ratio (kg/kg)
}

export interface ChartLine {
  id: string;
  type: 'rh' | 'wetbulb' | 'enthalpy' | 'volume' | 'saturation';
  value: number;
  points: ChartPoint[];
  label: string;
}

export interface ChartBounds {
  minTemp: number;
  maxTemp: number;
  minHumidity: number;
  maxHumidity: number;
  pressure: number;
}

const DEFAULT_BOUNDS: ChartBounds = {
  minTemp: -10,
  maxTemp: 50,
  minHumidity: 0,
  maxHumidity: 0.030,
  pressure: CONSTANTS.P,
};

// Generate relative humidity curves
export function generateRHCurves(
  bounds: ChartBounds = DEFAULT_BOUNDS,
  rhValues: number[] = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
): ChartLine[] {
  const curves: ChartLine[] = [];

  for (const rh of rhValues) {
    const points: ChartPoint[] = [];
    const tempStep = 0.5;

    for (let T = bounds.minTemp; T <= bounds.maxTemp; T += tempStep) {
      const W = humidityRatio(T, rh, bounds.pressure);

      // Only include points within humidity ratio bounds
      if (W >= bounds.minHumidity && W <= bounds.maxHumidity) {
        points.push({ x: T, y: W });
      }
    }

    if (points.length > 1) {
      curves.push({
        id: `rh-${rh}`,
        type: 'rh',
        value: rh,
        points,
        label: `${rh}%`,
      });
    }
  }

  return curves;
}

// Generate wet bulb temperature lines
export function generateWetBulbLines(
  bounds: ChartBounds = DEFAULT_BOUNDS,
  wbValues: number[] = []
): ChartLine[] {
  // Default wet bulb values if none provided
  if (wbValues.length === 0) {
    for (let wb = -10; wb <= 35; wb += 5) {
      wbValues.push(wb);
    }
  }

  const lines: ChartLine[] = [];

  for (const Twb of wbValues) {
    const points: ChartPoint[] = [];

    // For each wet bulb temperature, generate points along different dry bulb temperatures
    for (let T = Twb; T <= bounds.maxTemp; T += 1) {
      // Wet bulb temperature cannot exceed dry bulb temperature
      if (T < Twb) continue;

      // At saturation (100% RH), wet bulb equals dry bulb
      if (T === Twb) {
        const W = humidityRatio(T, 100, bounds.pressure);
        if (W >= bounds.minHumidity && W <= bounds.maxHumidity) {
          points.push({ x: T, y: W });
        }
        continue;
      }

      // For other points, use iterative calculation
      // This is complex, so we'll approximate using enthalpy lines
      // Wet bulb lines are approximately parallel to enthalpy lines
      const h_wb = enthalpy(Twb, humidityRatio(Twb, 100, bounds.pressure));

      // Find humidity ratio that gives same enthalpy at temperature T
      // Using ASHRAE formula: h = cp_air*T + W*(h_fg0 + cp_vapor*T)
      const W = (h_wb - CONSTANTS.Cp_air * T) / (CONSTANTS.Lv + CONSTANTS.Cp_vapor * T);

      if (W >= 0 && W <= bounds.maxHumidity && W >= bounds.minHumidity) {
        points.push({ x: T, y: W });
      }
    }

    if (points.length > 1) {
      lines.push({
        id: `wb-${Twb}`,
        type: 'wetbulb',
        value: Twb,
        points,
        label: `${Twb}°C`,
      });
    }
  }

  return lines;
}

// Generate constant enthalpy lines
export function generateEnthalpyLines(
  bounds: ChartBounds = DEFAULT_BOUNDS,
  enthalpyValues: number[] = []
): ChartLine[] {
  // Default enthalpy values if none provided (kJ/kg)
  if (enthalpyValues.length === 0) {
    for (let h = 0; h <= 120; h += 10) {
      enthalpyValues.push(h);
    }
  }

  const lines: ChartLine[] = [];

  for (const h of enthalpyValues) {
    const points: ChartPoint[] = [];

    // For each enthalpy value, calculate points at different temperatures
    for (let T = bounds.minTemp; T <= bounds.maxTemp; T += 1) {
      // Calculate humidity ratio from enthalpy equation
      // h = cp_air*T + W*(h_fg0 + cp_vapor*T)
      const W = (h - CONSTANTS.Cp_air * T) / (CONSTANTS.Lv + CONSTANTS.Cp_vapor * T);

      // Check if point is within bounds
      if (W >= bounds.minHumidity && W <= bounds.maxHumidity && W >= 0) {
        // Also check if it's below saturation
        const W_sat = humidityRatio(T, 100, bounds.pressure);
        if (W <= W_sat) {
          points.push({ x: T, y: W });
        }
      }
    }

    if (points.length > 1) {
      lines.push({
        id: `enthalpy-${h}`,
        type: 'enthalpy',
        value: h,
        points,
        label: `${h} kJ/kg`,
      });
    }
  }

  return lines;
}

// Generate constant specific volume lines
export function generateVolumeLines(
  bounds: ChartBounds = DEFAULT_BOUNDS,
  volumeValues: number[] = []
): ChartLine[] {
  // Default specific volume values if none provided (m³/kg)
  if (volumeValues.length === 0) {
    for (let v = 0.75; v <= 0.95; v += 0.05) {
      volumeValues.push(Math.round(v * 1000) / 1000); // Round to 3 decimal places
    }
  }

  const lines: ChartLine[] = [];

  for (const v of volumeValues) {
    const points: ChartPoint[] = [];

    // For each specific volume, calculate points at different temperatures
    for (let T = bounds.minTemp; T <= bounds.maxTemp; T += 1) {
      // Calculate humidity ratio from specific volume equation
      // v = Ra * Tk * (1 + 1.6078 * W) / P
      const Tk = T + CONSTANTS.T_zero;
      const ratio = CONSTANTS.Rv / CONSTANTS.Ra;
      const W = ((v * bounds.pressure) / (CONSTANTS.Ra * Tk) - 1) / ratio;

      // Check if point is within bounds
      if (W >= bounds.minHumidity && W <= bounds.maxHumidity && W >= 0) {
        // Also check if it's below saturation
        const W_sat = humidityRatio(T, 100, bounds.pressure);
        if (W <= W_sat) {
          points.push({ x: T, y: W });
        }
      }
    }

    if (points.length > 1) {
      lines.push({
        id: `volume-${v}`,
        type: 'volume',
        value: v,
        points,
        label: `${v.toFixed(3)} m³/kg`,
      });
    }
  }

  return lines;
}

// Generate saturation line (100% RH curve)
export function generateSaturationLine(
  bounds: ChartBounds = DEFAULT_BOUNDS
): ChartLine {
  const points: ChartPoint[] = [];
  const tempStep = 0.2;

  for (let T = bounds.minTemp; T <= bounds.maxTemp; T += tempStep) {
    const W = humidityRatio(T, 100, bounds.pressure);

    if (W >= bounds.minHumidity && W <= bounds.maxHumidity) {
      points.push({ x: T, y: W });
    }
  }

  return {
    id: 'saturation',
    type: 'saturation',
    value: 100,
    points,
    label: 'Saturation',
  };
}

// Generate all chart data
export function generateChartData(bounds: ChartBounds = DEFAULT_BOUNDS): {
  rhCurves: ChartLine[];
  wetBulbLines: ChartLine[];
  enthalpyLines: ChartLine[];
  volumeLines: ChartLine[];
  saturationLine: ChartLine;
  bounds: ChartBounds;
} {
  return {
    rhCurves: generateRHCurves(bounds),
    wetBulbLines: generateWetBulbLines(bounds),
    enthalpyLines: generateEnthalpyLines(bounds),
    volumeLines: generateVolumeLines(bounds),
    saturationLine: generateSaturationLine(bounds),
    bounds,
  };
}

// Helper function to interpolate between points for smoother curves
export function interpolatePoints(points: ChartPoint[], segments: number = 100): ChartPoint[] {
  if (points.length < 2) return points;

  const interpolated: ChartPoint[] = [];
  const totalLength = points.length - 1;

  for (let i = 0; i < totalLength; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const segmentSteps = Math.ceil(segments / totalLength);

    for (let j = 0; j < segmentSteps; j++) {
      const t = j / segmentSteps;
      interpolated.push({
        x: p1.x + (p2.x - p1.x) * t,
        y: p1.y + (p2.y - p1.y) * t,
      });
    }
  }

  // Add the last point
  interpolated.push(points[points.length - 1]);

  return interpolated;
}

// Function to find intersection point between a vertical line (constant T) and a curve
export function findIntersection(
  temperature: number,
  curve: ChartPoint[]
): ChartPoint | null {
  if (curve.length < 2) return null;

  // Find the two points that bracket the temperature
  for (let i = 0; i < curve.length - 1; i++) {
    const p1 = curve[i];
    const p2 = curve[i + 1];

    if (p1.x <= temperature && p2.x >= temperature) {
      // Linear interpolation
      const t = (temperature - p1.x) / (p2.x - p1.x);
      return {
        x: temperature,
        y: p1.y + (p2.y - p1.y) * t,
      };
    }
  }

  return null;
}