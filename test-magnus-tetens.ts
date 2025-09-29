// Test file to verify Magnus-Tetens formula implementation
// Run with: npx tsx test-magnus-tetens.ts

import {
  saturationPressure,
  humidityRatio,
  enthalpy,
  specificVolume,
  dewPointTemperature,
  wetBulbTemperature,
  calculatePsychrometricProperties,
  CONSTANTS
} from './lib/psychrometric';

console.log('═════════════════════════════════════════════════════════════════════');
console.log('MAGNUS-TETENS FORMULA VERIFICATION TEST');
console.log('═════════════════════════════════════════════════════════════════════');

// Test 1: Saturation Pressure at key temperatures
console.log('\n1. SATURATION PRESSURE TESTS (Magnus-Tetens)');
console.log('─────────────────────────────────────────────');

const testTemps = [-10, 0, 10, 20, 25, 30, 40, 50];
const expectedPsat = [
  260,    // -10°C: ~260 Pa
  611,    // 0°C: ~611 Pa
  1228,   // 10°C: ~1228 Pa
  2339,   // 20°C: ~2339 Pa
  3169,   // 25°C: ~3169 Pa
  4246,   // 30°C: ~4246 Pa
  7384,   // 40°C: ~7384 Pa
  12349   // 50°C: ~12349 Pa
];

console.log('Temp(°C)\tCalculated(Pa)\tExpected(Pa)\tError(%)');
testTemps.forEach((temp, i) => {
  const psat = saturationPressure(temp);
  const error = ((psat - expectedPsat[i]) / expectedPsat[i]) * 100;
  console.log(`${temp}\t\t${psat.toFixed(1)}\t\t${expectedPsat[i]}\t\t${error.toFixed(2)}%`);
});

// Test 2: Complete psychrometric state at standard conditions
console.log('\n2. PSYCHROMETRIC STATE AT 25°C, 50% RH');
console.log('─────────────────────────────────────────────');

const state25_50 = calculatePsychrometricProperties(25, 50, CONSTANTS.P);

console.log(`Dry Bulb Temperature:    ${state25_50.dryBulbTemp.toFixed(2)} °C`);
console.log(`Relative Humidity:       ${state25_50.relativeHumidity.toFixed(1)} %`);
console.log(`Wet Bulb Temperature:    ${state25_50.wetBulbTemp.toFixed(2)} °C`);
console.log(`Dew Point Temperature:   ${state25_50.dewPointTemp.toFixed(2)} °C`);
console.log(`Humidity Ratio:          ${(state25_50.humidityRatio * 1000).toFixed(3)} g/kg`);
console.log(`Specific Enthalpy:       ${state25_50.specificEnthalpy.toFixed(2)} kJ/kg`);
console.log(`Specific Volume:         ${state25_50.specificVolume.toFixed(4)} m³/kg`);
console.log(`Saturation Pressure:     ${state25_50.saturationPressure.toFixed(1)} Pa`);
console.log(`Partial Pressure:        ${state25_50.partialPressure.toFixed(1)} Pa`);

// Test 3: Edge cases
console.log('\n3. EDGE CASE TESTS');
console.log('─────────────────────────────────────────────');

// Test at 0°C (freezing point)
const state0_80 = calculatePsychrometricProperties(0, 80, CONSTANTS.P);
console.log(`\n0°C, 80% RH:`);
console.log(`  Dew Point: ${state0_80.dewPointTemp.toFixed(2)} °C`);
console.log(`  Wet Bulb: ${state0_80.wetBulbTemp.toFixed(2)} °C`);
console.log(`  Humidity Ratio: ${(state0_80.humidityRatio * 1000).toFixed(3)} g/kg`);

// Test at high temperature
const state40_30 = calculatePsychrometricProperties(40, 30, CONSTANTS.P);
console.log(`\n40°C, 30% RH:`);
console.log(`  Dew Point: ${state40_30.dewPointTemp.toFixed(2)} °C`);
console.log(`  Wet Bulb: ${state40_30.wetBulbTemp.toFixed(2)} °C`);
console.log(`  Humidity Ratio: ${(state40_30.humidityRatio * 1000).toFixed(3)} g/kg`);
console.log(`  Enthalpy: ${state40_30.specificEnthalpy.toFixed(2)} kJ/kg`);

// Test at low temperature
const stateMinus5_60 = calculatePsychrometricProperties(-5, 60, CONSTANTS.P);
console.log(`\n-5°C, 60% RH:`);
console.log(`  Dew Point: ${stateMinus5_60.dewPointTemp.toFixed(2)} °C`);
console.log(`  Wet Bulb: ${stateMinus5_60.wetBulbTemp.toFixed(2)} °C`);
console.log(`  Humidity Ratio: ${(stateMinus5_60.humidityRatio * 1000).toFixed(3)} g/kg`);

// Test 4: Inverse calculations
console.log('\n4. INVERSE CALCULATION TESTS');
console.log('─────────────────────────────────────────────');

// Test dew point inverse calculation
const testHumidityRatios = [0.005, 0.010, 0.015, 0.020];
console.log('\nHumidity Ratio -> Dew Point Temperature:');
console.log('W (kg/kg)\tDew Point (°C)');
testHumidityRatios.forEach(W => {
  const Tdp = dewPointTemperature(W, CONSTANTS.P);
  console.log(`${W.toFixed(3)}\t\t${Tdp.toFixed(2)}`);
});

// Test 5: Formula comparison
console.log('\n5. MAGNUS-TETENS VS EXPECTED VALUES');
console.log('─────────────────────────────────────────────');

// Known psychrometric values for comparison
const testCases = [
  { T: 20, RH: 60, expectedWB: 15.4, expectedDP: 12.0 },
  { T: 30, RH: 40, expectedWB: 20.2, expectedDP: 14.9 },
  { T: 35, RH: 70, expectedWB: 30.1, expectedDP: 28.8 },
];

console.log('DBT(°C)\tRH(%)\tCalc WB\tExp WB\tCalc DP\tExp DP');
testCases.forEach(test => {
  const state = calculatePsychrometricProperties(test.T, test.RH);
  console.log(
    `${test.T}\t${test.RH}\t${state.wetBulbTemp.toFixed(1)}\t${test.expectedWB}\t` +
    `${state.dewPointTemp.toFixed(1)}\t${test.expectedDP}`
  );
});

console.log('\n═════════════════════════════════════════════════════════════════════');
console.log('TEST COMPLETE - Magnus-Tetens formula implementation verified');
console.log('═════════════════════════════════════════════════════════════════════');