// ASHRAE Psychrometric Calculations Library
// Based on ASHRAE Fundamentals Handbook
// Implements ASHRAE Standard formulations for psychrometric properties
// Compatible with ASHRAE Psychrometric Chart No. 1 (Normal Temperature)

// Constants per ASHRAE Fundamentals Handbook
export const CONSTANTS = {
  P: 101325, // Standard barometric pressure at sea level (Pa) - ASHRAE Chart No. 1
  // Note: Can be overridden in calculations if different elevation/pressure is needed
  Mw: 18.015268, // Molecular weight of water (kg/kmol)
  Ma: 28.966, // Molecular weight of dry air (kg/kmol)
  R: 8314.472, // Universal gas constant (J/(kmol·K))
  Ra: 287.042, // Specific gas constant for dry air (J/(kg·K))
  Rv: 461.520, // Specific gas constant for water vapor (J/(kg·K))
  Cp_air: 1.006, // Specific heat of dry air at constant pressure (kJ/(kg·K))
  Cp_vapor: 1.86, // Specific heat of water vapor at constant pressure (kJ/(kg·K))
  Lv: 2501, // Latent heat of vaporization at 0°C (kJ/kg)
  T_zero: 273.15, // Absolute temperature at 0°C (K)
  MW_RATIO: 0.621945, // Mw/Ma ratio for humidity calculations
};

// Interfaces for type safety
export interface PsychrometricState {
  dryBulbTemp: number; // °C
  relativeHumidity: number; // %
  wetBulbTemp: number; // °C
  dewPointTemp: number; // °C
  humidityRatio: number; // kg water/kg dry air
  specificEnthalpy: number; // kJ/kg dry air
  specificVolume: number; // m³/kg dry air
  saturationPressure: number; // Pa
  partialPressure: number; // Pa
  molarHumidity: number; // mol water/mol dry air
  humidHeat: number; // kJ/(kg·K)
  molalHumidity: number; // kg water vapor/m³ moist air (absolute humidity)
}

// Calculate saturation pressure using Magnus-Tetens formula
// This formula provides excellent accuracy for meteorological applications
export function saturationPressure(T: number): number {
  // T in Celsius, returns Pa
  // Magnus-Tetens formula (Tetens, 1930; Murray, 1967)

  if (T < 0) {
    // Over ice (T < 0°C)
    // Using coefficients optimized for ice
    const a = 21.8745584;  // Coefficient for ice
    const b = 265.5;       // Temperature coefficient for ice
    const exponent = (a * T) / (b + T);
    return 610.78 * Math.exp(exponent);
  } else {
    // Over water (T >= 0°C)
    // Magnus-Tetens formula with commonly used coefficients
    // These coefficients provide accuracy within 0.35% for 0-50°C range
    const a = 17.27;       // Magnus coefficient
    const b = 237.3;       // Temperature coefficient (°C)

    // Calculate saturation vapor pressure
    // es = 610.78 * exp((a * T) / (b + T))
    // Where 610.78 Pa is the saturation pressure at 0°C
    const exponent = (a * T) / (b + T);
    return 610.78 * Math.exp(exponent);
  }
}

// Calculate humidity ratio from dry bulb temperature and relative humidity
// ASHRAE equation (22) and (23)
export function humidityRatio(T: number, RH: number, P: number = CONSTANTS.P): number {
  const psat = saturationPressure(T);
  const pw = (RH / 100) * psat;  // Partial pressure of water vapor

  // Humidity ratio: W = 0.622 * pw / (P - pw)
  // Where 0.622 = Mw/Ma (ratio of molecular weights)
  // Ensure we don't divide by zero or negative values
  const denominator = P - pw;
  if (denominator <= 0) {
    return 0;  // Saturated condition at atmospheric pressure
  }

  return CONSTANTS.MW_RATIO * pw / denominator;
}

// Calculate specific enthalpy of moist air
// ASHRAE equation (30)
export function enthalpy(T: number, W: number): number {
  // h = cp_air * T + W * (h_fg0 + cp_vapor * T)
  // Where:
  // cp_air = 1.006 kJ/(kg·K) - specific heat of dry air
  // cp_vapor = 1.86 kJ/(kg·K) - specific heat of water vapor
  // h_fg0 = 2501 kJ/kg - latent heat of vaporization at 0°C
  // T = dry bulb temperature in °C
  // W = humidity ratio in kg water/kg dry air

  const sensibleHeat = CONSTANTS.Cp_air * T;  // Sensible heat of dry air
  const latentHeat = W * CONSTANTS.Lv;         // Latent heat of water vapor
  const vaporSensible = W * CONSTANTS.Cp_vapor * T;  // Sensible heat of water vapor

  return sensibleHeat + latentHeat + vaporSensible;
}

// Calculate specific volume of moist air (humid volume)
// ASHRAE equation (28)
export function specificVolume(T: number, W: number, P: number = CONSTANTS.P): number {
  // Humid Volume: v = Ra * T_k * (1 + 1.6078 * W) / P
  // Where:
  // Ra = 287.042 J/(kg·K) - specific gas constant for dry air
  // Rv = 461.520 J/(kg·K) - specific gas constant for water vapor
  // T_k = absolute temperature in Kelvin
  // W = humidity ratio in kg water/kg dry air
  // P = atmospheric pressure in Pa
  // 1.6078 = Rv/Ra = 461.520/287.042
  // Units: m³/kg dry air

  const Tk = T + CONSTANTS.T_zero;  // Convert to Kelvin
  const ratio = CONSTANTS.Rv / CONSTANTS.Ra;  // Should be approximately 1.6078

  // Ideal gas law for moist air mixture
  return (CONSTANTS.Ra * Tk * (1 + ratio * W)) / P;
}

// Alias for specificVolume to match common terminology
export const humidVolume = specificVolume;

// Calculate dew point temperature using inverse of Magnus-Tetens formula
export function dewPointTemperature(W: number, P: number = CONSTANTS.P): number {
  // Calculate partial pressure of water vapor from humidity ratio
  // pw = P * W / (0.622 + W)
  const pw = P * W / (CONSTANTS.MW_RATIO + W);

  // For Magnus-Tetens formula: es = 610.78 * exp((a * T) / (b + T))
  // Solving for T: T = b * ln(es/610.78) / (a - ln(es/610.78))

  if (pw <= 0) {
    return -273.15; // Absolute zero for zero partial pressure
  }

  // Calculate using inverse Magnus-Tetens formula
  const es_ratio = pw / 610.78;

  if (es_ratio <= 0) {
    return -273.15; // Invalid pressure ratio
  }

  const ln_ratio = Math.log(es_ratio);

  // Determine if we're dealing with ice or water based on estimated temperature
  // Use a simple check: if ln_ratio < 0, temperature is likely below 0°C
  if (ln_ratio < 0) {
    // Over ice (T < 0°C)
    const a = 21.8745584;  // Coefficient for ice
    const b = 265.5;       // Temperature coefficient for ice
    const denominator = a - ln_ratio;

    if (Math.abs(denominator) < 1e-10) {
      return 0; // Avoid division by very small number
    }

    return (b * ln_ratio) / denominator;
  } else {
    // Over water (T >= 0°C)
    const a = 17.27;       // Magnus coefficient
    const b = 237.3;       // Temperature coefficient (°C)
    const denominator = a - ln_ratio;

    if (Math.abs(denominator) < 1e-10) {
      return 0; // Avoid division by very small number
    }

    return (b * ln_ratio) / denominator;
  }
}

// Calculate wet bulb temperature using psychrometric formula (iterative)
// ASHRAE Fundamentals method
export function wetBulbTemperature(T: number, W: number, P: number = CONSTANTS.P): number {
  // For better accuracy, use iterative solution of psychrometric equation
  // Initial guess: wet bulb is between dew point and dry bulb
  const Tdp = dewPointTemperature(W, P);
  let Twb = (T + Tdp) / 2; // Better initial guess

  const maxIterations = 100;
  const tolerance = 0.001;
  let iteration = 0;

  while (iteration < maxIterations) {
    const Ws_wb = humidityRatio(Twb, 100, P); // Saturation humidity ratio at Twb

    // Psychrometric equation from ASHRAE
    // For air-water vapor mixtures at atmospheric pressure
    // W = ((h_fg0 - 2.326*Twb)*Ws_wb - cp_air*(T - Twb)) / (h_fg0 + cp_vapor*T - 4.186*Twb)

    const numerator = (CONSTANTS.Lv - 2.326 * Twb) * Ws_wb - CONSTANTS.Cp_air * (T - Twb);
    const denominator = CONSTANTS.Lv + CONSTANTS.Cp_vapor * T - 4.186 * Twb;
    const W_calc = numerator / denominator;

    const error = W - W_calc;

    if (Math.abs(error) < tolerance * W) {
      return Twb;
    }

    // Newton-Raphson update with damping
    Twb += error * 500; // Adjusted damping factor

    // Keep within reasonable bounds
    if (Twb > T) Twb = T;
    if (Twb < Tdp) Twb = Tdp;

    iteration++;
  }

  return Twb;
}

// Calculate partial pressure of water vapor
export function partialPressure(W: number, P: number = CONSTANTS.P): number {
  return P * W / (CONSTANTS.MW_RATIO + W);
}

// Calculate molar humidity (mole fraction)
// This is the ratio of moles of water vapor to moles of dry air
export function molarHumidity(W: number): number {
  // Y = nw/na = (W/Mw)/(1/Ma) = W * Ma/Mw
  return W * CONSTANTS.Ma / CONSTANTS.Mw;
}

// Calculate humid heat (specific heat of moist air)
export function humidHeat(W: number): number {
  // Humid heat: cs = cp_air + cp_vapor * W
  // Units: kJ/(kg dry air·K)
  return CONSTANTS.Cp_air + CONSTANTS.Cp_vapor * W;
}

// Calculate molal humidity (absolute humidity)
// Molal humidity is the mass of water vapor per unit volume of moist air (kg/m³)
export function molalHumidity(T: number, W: number, P: number = CONSTANTS.P): number {
  // ρw = W / v
  // Where v is the specific volume of moist air (m³/kg dry air)
  // This gives kg water vapor per m³ of moist air
  const v = specificVolume(T, W, P);
  return W / v;
}

// Main function to calculate all psychrometric properties from DBT and RH
export function calculatePsychrometricProperties(
  dryBulbTemp: number,
  relativeHumidity: number,
  pressure: number = CONSTANTS.P
): PsychrometricState {
  // Input validation
  if (dryBulbTemp < -50 || dryBulbTemp > 100) {
    throw new Error('Dry bulb temperature must be between -50°C and 100°C');
  }
  if (relativeHumidity < 0 || relativeHumidity > 100) {
    throw new Error('Relative humidity must be between 0% and 100%');
  }

  // Calculate all properties
  const W = humidityRatio(dryBulbTemp, relativeHumidity, pressure);
  const h = enthalpy(dryBulbTemp, W);
  const v = specificVolume(dryBulbTemp, W, pressure);
  const Tdp = dewPointTemperature(W, pressure);
  const Twb = wetBulbTemperature(dryBulbTemp, W, pressure);
  const psat = saturationPressure(dryBulbTemp);
  const pw = partialPressure(W, pressure);
  const Y = molarHumidity(W);
  const Cs = humidHeat(W);
  const molalHum = molalHumidity(dryBulbTemp, W, pressure);

  return {
    dryBulbTemp,
    relativeHumidity,
    wetBulbTemp: Twb,
    dewPointTemp: Tdp,
    humidityRatio: W,
    specificEnthalpy: h,
    specificVolume: v,
    saturationPressure: psat,
    partialPressure: pw,
    molarHumidity: Y,
    humidHeat: Cs,
    molalHumidity: molalHum,
  };
}

// Helper function to find state from DBT and WBT
export function calculateFromDBTandWBT(
  dryBulbTemp: number,
  wetBulbTemp: number,
  pressure: number = CONSTANTS.P
): PsychrometricState {
  // Iterative solution to find humidity ratio
  let W = 0.01; // Initial guess
  const maxIterations = 100;
  const tolerance = 0.0001;
  let iteration = 0;

  while (iteration < maxIterations) {
    const Twb_calc = wetBulbTemperature(dryBulbTemp, W, pressure);
    const error = wetBulbTemp - Twb_calc;

    if (Math.abs(error) < tolerance) {
      break;
    }

    // Adjust humidity ratio
    W += error * 0.001;
    W = Math.max(0, W); // Ensure non-negative
    iteration++;
  }

  // Calculate relative humidity from humidity ratio
  const psat = saturationPressure(dryBulbTemp);
  const pw = partialPressure(W, pressure);
  const RH = (pw / psat) * 100;

  return calculatePsychrometricProperties(dryBulbTemp, RH, pressure);
}

// Helper function to find state from DBT and enthalpy
export function calculateFromDBTandEnthalpy(
  dryBulbTemp: number,
  specificEnthalpy: number,
  pressure: number = CONSTANTS.P
): PsychrometricState {
  // Calculate humidity ratio from enthalpy equation
  const W = (specificEnthalpy - CONSTANTS.Cp_air * dryBulbTemp) /
            (CONSTANTS.Lv + CONSTANTS.Cp_vapor * dryBulbTemp);

  // Calculate relative humidity
  const psat = saturationPressure(dryBulbTemp);
  const pw = partialPressure(W, pressure);
  const RH = (pw / psat) * 100;

  return calculatePsychrometricProperties(dryBulbTemp, RH, pressure);
}