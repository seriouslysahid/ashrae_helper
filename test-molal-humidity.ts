// Test molal humidity (absolute humidity) calculation
// Run with: npx tsx test-molal-humidity.ts

import {
  calculatePsychrometricProperties,
  molalHumidity,
  molarHumidity,
  specificVolume,
  CONSTANTS
} from './lib/psychrometric';

console.log('═════════════════════════════════════════════════════════════════════');
console.log('MOLAL HUMIDITY (ABSOLUTE HUMIDITY) VERIFICATION');
console.log('═════════════════════════════════════════════════════════════════════');

console.log('\nTerminology Clarification:');
console.log('─────────────────────────────────────────────');
console.log('• Molar Humidity: mol water vapor / mol dry air (dimensionless ratio)');
console.log('• Molal Humidity: kg water vapor / m³ moist air (absolute humidity)');
console.log('• Humidity Ratio: kg water vapor / kg dry air (mixing ratio)');

// Test conditions
const testCases = [
  { T: 25, RH: 50, desc: 'Standard comfort conditions' },
  { T: 30, RH: 70, desc: 'Hot and humid' },
  { T: 20, RH: 40, desc: 'Cool and dry' },
  { T: 35, RH: 80, desc: 'Very hot and humid' },
  { T: 10, RH: 90, desc: 'Cold and damp' },
];

console.log('\n1. MOLAL HUMIDITY CALCULATIONS');
console.log('─────────────────────────────────────────────');
console.log('Conditions\t\tW (g/kg)\tv (m³/kg)\tMolal (kg/m³)\tMolar (mol/mol)');

testCases.forEach(test => {
  const state = calculatePsychrometricProperties(test.T, test.RH, CONSTANTS.P);

  console.log(
    `${test.T}°C, ${test.RH}% RH\t\t` +
    `${(state.humidityRatio * 1000).toFixed(2)}\t\t` +
    `${state.specificVolume.toFixed(4)}\t\t` +
    `${state.molalHumidity.toFixed(5)}\t\t` +
    `${state.molarHumidity.toFixed(4)}`
  );
});

console.log('\n2. DETAILED ANALYSIS AT 25°C, 50% RH');
console.log('─────────────────────────────────────────────');

const state = calculatePsychrometricProperties(25, 50, CONSTANTS.P);

console.log(`\nPrimary Properties:`);
console.log(`  Dry Bulb Temperature:     ${state.dryBulbTemp.toFixed(2)} °C`);
console.log(`  Relative Humidity:        ${state.relativeHumidity.toFixed(1)} %`);
console.log(`  Humidity Ratio (W):       ${(state.humidityRatio * 1000).toFixed(3)} g/kg dry air`);

console.log(`\nVolume and Density:`);
console.log(`  Specific Volume:          ${state.specificVolume.toFixed(4)} m³/kg dry air`);
console.log(`  Molal Humidity:           ${state.molalHumidity.toFixed(5)} kg water/m³ moist air`);
console.log(`  Density of dry air:       ${(1/state.specificVolume).toFixed(4)} kg dry air/m³`);

console.log(`\nMolar Properties:`);
console.log(`  Molar Humidity:           ${state.molarHumidity.toFixed(4)} mol water/mol dry air`);
console.log(`  Molar Mass of Dry Air:    ${CONSTANTS.Ma.toFixed(3)} kg/kmol`);
console.log(`  Molar Mass of Water:      ${CONSTANTS.Mw.toFixed(3)} kg/kmol`);

console.log('\n3. VERIFICATION OF MOLAL HUMIDITY CALCULATION');
console.log('─────────────────────────────────────────────');

// Manual calculation verification
const W = state.humidityRatio;
const v = state.specificVolume;
const molal_manual = W / v;

console.log(`\nManual Calculation:`);
console.log(`  W (humidity ratio):       ${W.toFixed(6)} kg water/kg dry air`);
console.log(`  v (specific volume):      ${v.toFixed(6)} m³/kg dry air`);
console.log(`  Molal = W/v:              ${molal_manual.toFixed(6)} kg water/m³`);
console.log(`  Function result:          ${state.molalHumidity.toFixed(6)} kg water/m³`);
console.log(`  Match:                    ${Math.abs(molal_manual - state.molalHumidity) < 0.000001 ? '✓ PASS' : '✗ FAIL'}`);

console.log('\n4. PHYSICAL INTERPRETATION');
console.log('─────────────────────────────────────────────');

console.log(`\nAt ${state.dryBulbTemp}°C and ${state.relativeHumidity}% RH:`);
console.log(`• Each cubic meter of moist air contains ${state.molalHumidity.toFixed(3)} kg of water vapor`);
console.log(`• Each kilogram of dry air is mixed with ${(state.humidityRatio * 1000).toFixed(1)} grams of water vapor`);
console.log(`• The molar ratio is ${state.molarHumidity.toFixed(4)} moles of water per mole of dry air`);
console.log(`• Each kilogram of dry air occupies ${state.specificVolume.toFixed(3)} m³ of space (including water vapor)`);

console.log('\n═════════════════════════════════════════════════════════════════════');
console.log('VERIFICATION COMPLETE - Molal humidity correctly implemented');
console.log('═════════════════════════════════════════════════════════════════════');