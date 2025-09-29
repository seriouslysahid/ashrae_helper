import { useState, useCallback, useMemo, useEffect } from 'react';
import { calculatePsychrometricProperties, PsychrometricState, CONSTANTS } from '@/lib/psychrometric';

interface UsePsychrometricReturn {
  dryBulbTemp: number;
  relativeHumidity: number;
  state: PsychrometricState;
  setDryBulbTemp: (temp: number) => void;
  setRelativeHumidity: (rh: number) => void;
  reset: () => void;
  isValid: boolean;
  error: string | null;
}

const DEFAULT_DBT = 25; // °C
const DEFAULT_RH = 50; // %

export function usePsychrometric(
  initialDBT: number = DEFAULT_DBT,
  initialRH: number = DEFAULT_RH,
  pressure: number = CONSTANTS.P
): UsePsychrometricReturn {
  const [dryBulbTemp, setDryBulbTempState] = useState(initialDBT);
  const [relativeHumidity, setRelativeHumidityState] = useState(initialRH);
  const [error, setError] = useState<string | null>(null);

  // Validated setters with proper bounds checking
  const setDryBulbTemp = useCallback((temp: number) => {
    // Clamp to valid range
    const clampedTemp = Math.max(-10, Math.min(50, temp));
    if (!isNaN(clampedTemp)) {
      setDryBulbTempState(clampedTemp);
      setError(null);
    }
  }, []);

  const setRelativeHumidity = useCallback((rh: number) => {
    // Clamp to valid range
    const clampedRH = Math.max(0, Math.min(100, rh));
    if (!isNaN(clampedRH)) {
      setRelativeHumidityState(clampedRH);
      setError(null);
    }
  }, []);

  // Calculate psychrometric state
  const state = useMemo(() => {
    try {
      return calculatePsychrometricProperties(dryBulbTemp, relativeHumidity, pressure);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calculation error');
      // Return default state on error
      return calculatePsychrometricProperties(DEFAULT_DBT, DEFAULT_RH, pressure);
    }
  }, [dryBulbTemp, relativeHumidity, pressure]);

  // Reset to default values
  const reset = useCallback(() => {
    setDryBulbTempState(DEFAULT_DBT);
    setRelativeHumidityState(DEFAULT_RH);
    setError(null);
  }, []);

  // Validate state
  const isValid = useMemo(() => {
    return (
      !error &&
      dryBulbTemp >= -10 &&
      dryBulbTemp <= 50 &&
      relativeHumidity >= 0 &&
      relativeHumidity <= 100
    );
  }, [dryBulbTemp, relativeHumidity, error]);

  return {
    dryBulbTemp,
    relativeHumidity,
    state,
    setDryBulbTemp,
    setRelativeHumidity,
    reset,
    isValid,
    error,
  };
}

// Hook for debounced values (useful for sliders)
export function useDebouncedValue<T>(value: T, delay: number = 100): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}