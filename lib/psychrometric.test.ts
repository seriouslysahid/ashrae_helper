// Test file for psychrometric calculations
// Test values from ASHRAE Fundamentals Handbook

import {
  calculatePsychrometricProperties,
  saturationPressure,
  humidityRatio,
  enthalpy,
  specificVolume,
  dewPointTemperature,
  wetBulbTemperature,
} from './psychrometric';

// Test cases with known values from ASHRAE tables
const testCases = [
  {
    input: { dbt: 25, rh: 50 },
    expected: {
      wetBulbTemp: 18.1, // ±0.5°C
      dewPointTemp: 13.9, // ±0.5°C
      humidityRatio: 0.00993, // ±0.0001
      enthalpy: 50.3, // ±1 kJ/kg
      specificVolume: 0.856, // ±0.005 m³/kg
    }
  },
  {
    input: { dbt: 30, rh: 60 },
    expected: {
      wetBulbTemp: 24.1, // ±0.5°C
      dewPointTemp: 21.4, // ±0.5°C
      humidityRatio: 0.01606, // ±0.0001
      enthalpy: 71.0, // ±1 kJ/kg
      specificVolume: 0.879, // ±0.005 m³/kg
    }
  },
  {
    input: { dbt: 20, rh: 40 },
    expected: {
      wetBulbTemp: 13.2, // ±0.5°C
      dewPointTemp: 6.0, // ±0.5°C
      humidityRatio: 0.00580, // ±0.0001
      enthalpy: 34.7, // ±1 kJ/kg
      specificVolume: 0.837, // ±0.005 m³/kg
    }
  }
];

function runTests() {
  console.log('Running Psychrometric Calculation Tests\n');
  console.log('==========================================\n');

  testCases.forEach((testCase, index) => {
    console.log(`Test Case ${index + 1}:`);
    console.log(`Input: DBT = ${testCase.input.dbt}°C, RH = ${testCase.input.rh}%\n`);

    const result = calculatePsychrometricProperties(
      testCase.input.dbt,
      testCase.input.rh
    );

    console.log('Calculated vs Expected (tolerance):');
    console.log('-----------------------------------');

    // Check wet bulb temperature
    const wbtDiff = Math.abs(result.wetBulbTemp - testCase.expected.wetBulbTemp);
    console.log(`Wet Bulb Temp: ${result.wetBulbTemp.toFixed(2)}°C vs ${testCase.expected.wetBulbTemp}°C (±0.5°C) ${wbtDiff <= 0.5 ? '✓' : '✗'}`);

    // Check dew point temperature
    const dptDiff = Math.abs(result.dewPointTemp - testCase.expected.dewPointTemp);
    console.log(`Dew Point Temp: ${result.dewPointTemp.toFixed(2)}°C vs ${testCase.expected.dewPointTemp}°C (±0.5°C) ${dptDiff <= 0.5 ? '✓' : '✗'}`);

    // Check humidity ratio
    const wDiff = Math.abs(result.humidityRatio - testCase.expected.humidityRatio);
    console.log(`Humidity Ratio: ${result.humidityRatio.toFixed(5)} vs ${testCase.expected.humidityRatio} kg/kg (±0.0001) ${wDiff <= 0.0001 ? '✓' : '✗'}`);

    // Check enthalpy
    const hDiff = Math.abs(result.specificEnthalpy - testCase.expected.enthalpy);
    console.log(`Enthalpy: ${result.specificEnthalpy.toFixed(1)} vs ${testCase.expected.enthalpy} kJ/kg (±1) ${hDiff <= 1 ? '✓' : '✗'}`);

    // Check specific volume
    const vDiff = Math.abs(result.specificVolume - testCase.expected.specificVolume);
    console.log(`Specific Volume: ${result.specificVolume.toFixed(3)} vs ${testCase.expected.specificVolume} m³/kg (±0.005) ${vDiff <= 0.005 ? '✓' : '✗'}`);

    console.log('\n');
  });

  // Additional tests for edge cases
  console.log('Edge Case Tests:');
  console.log('----------------');

  // Test at saturation (100% RH)
  const satTest = calculatePsychrometricProperties(25, 100);
  console.log(`At saturation (25°C, 100% RH):`);
  console.log(`  DBT = WBT = ${satTest.wetBulbTemp.toFixed(2)}°C (should be equal) ${Math.abs(satTest.dryBulbTemp - satTest.wetBulbTemp) < 0.1 ? '✓' : '✗'}`);
  console.log(`  DBT = DPT = ${satTest.dewPointTemp.toFixed(2)}°C (should be equal) ${Math.abs(satTest.dryBulbTemp - satTest.dewPointTemp) < 0.1 ? '✓' : '✗'}`);

  // Test at 0% RH
  const dryTest = calculatePsychrometricProperties(25, 0);
  console.log(`\nAt 0% RH (25°C):`);
  console.log(`  Humidity Ratio = ${dryTest.humidityRatio.toFixed(6)} (should be ~0) ${dryTest.humidityRatio < 0.00001 ? '✓' : '✗'}`);
  console.log(`  Enthalpy = ${dryTest.specificEnthalpy.toFixed(2)} kJ/kg (should be ~25.1) ${Math.abs(dryTest.specificEnthalpy - 25.125) < 0.5 ? '✓' : '✗'}`);

  console.log('\n==========================================');
  console.log('Tests Complete!\n');
}

// Export for use in other files if needed
export { runTests };

// Run tests if this file is executed directly
if (typeof window === 'undefined') {
  runTests();
}