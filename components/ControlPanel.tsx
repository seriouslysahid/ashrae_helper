'use client';

import React, { useCallback } from 'react';
import { RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ControlPanelProps {
  dryBulbTemp: number;
  relativeHumidity: number;
  onDryBulbChange: (value: number) => void;
  onHumidityChange: (value: number) => void;
  onReset?: () => void;
  className?: string;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  dryBulbTemp,
  relativeHumidity,
  onDryBulbChange,
  onHumidityChange,
  onReset,
  className,
}) => {
  const handleDryBulbChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseFloat(e.target.value);
      onDryBulbChange(value);
    },
    [onDryBulbChange]
  );

  const handleHumidityChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseFloat(e.target.value);
      onHumidityChange(value);
    },
    [onHumidityChange]
  );

  const handleDryBulbInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseFloat(e.target.value);
      if (!isNaN(value) && value >= -10 && value <= 50) {
        onDryBulbChange(value);
      }
    },
    [onDryBulbChange]
  );

  const handleHumidityInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseFloat(e.target.value);
      if (!isNaN(value) && value >= 0 && value <= 100) {
        onHumidityChange(value);
      }
    },
    [onHumidityChange]
  );

  return (
    <div className={cn('bg-white rounded-lg border border-gray-200 p-6', className)}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Input Controls</h2>
        {onReset && (
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            title="Reset to default values"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        )}
      </div>

      <div className="space-y-6">
        {/* Dry Bulb Temperature Control */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="dbt-slider" className="text-sm font-medium text-gray-700">
              Dry Bulb Temperature
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={dryBulbTemp.toFixed(1)}
                onChange={handleDryBulbInput}
                className="w-20 px-2 py-1 text-sm text-right border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="-10"
                max="50"
                step="0.1"
              />
              <span className="text-sm text-gray-500">°C</span>
            </div>
          </div>
          <div className="relative">
            <input
              id="dbt-slider"
              type="range"
              min="-10"
              max="50"
              step="0.1"
              value={dryBulbTemp}
              onChange={handleDryBulbChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${
                  ((dryBulbTemp + 10) / 60) * 100
                }%, #e5e7eb ${((dryBulbTemp + 10) / 60) * 100}%, #e5e7eb 100%)`,
              }}
            />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-gray-500">-10°C</span>
              <span className="text-xs text-gray-500">50°C</span>
            </div>
          </div>
        </div>

        {/* Relative Humidity Control */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="rh-slider" className="text-sm font-medium text-gray-700">
              Relative Humidity
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={relativeHumidity.toFixed(1)}
                onChange={handleHumidityInput}
                className="w-20 px-2 py-1 text-sm text-right border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
                max="100"
                step="0.1"
              />
              <span className="text-sm text-gray-500">%</span>
            </div>
          </div>
          <div className="relative">
            <input
              id="rh-slider"
              type="range"
              min="0"
              max="100"
              step="0.1"
              value={relativeHumidity}
              onChange={handleHumidityChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${relativeHumidity}%, #e5e7eb ${relativeHumidity}%, #e5e7eb 100%)`,
              }}
            />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-gray-500">0%</span>
              <span className="text-xs text-gray-500">100%</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          background: #3b82f6;
          border: 2px solid white;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          background: #3b82f6;
          border: 2px solid white;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .slider:focus {
          outline: none;
        }

        .slider:focus::-webkit-slider-thumb {
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .slider:focus::-moz-range-thumb {
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
      `}</style>
    </div>
  );
};

export default ControlPanel;