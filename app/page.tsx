'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import ControlPanel from '@/components/ControlPanel';
import PropertyDisplay from '@/components/PropertyDisplay';
import { usePsychrometric } from '@/hooks/usePsychrometric';

// Dynamic import for D3 chart to avoid SSR issues
const PsychrometricChart = dynamic(
  () => import('@/components/PsychrometricChart'),
  { ssr: false, loading: () => <div className="w-full h-[600px] bg-gray-50 animate-pulse rounded-lg" /> }
);

export default function Home() {
  const {
    dryBulbTemp,
    relativeHumidity,
    state,
    setDryBulbTemp,
    setRelativeHumidity,
    reset,
    error,
  } = usePsychrometric();

  const handleChartClick = (dbt: number, rh: number) => {
    setDryBulbTemp(dbt);
    setRelativeHumidity(rh);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Psychrometric Chart Visualization
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Interactive ASHRAE psychrometric chart with real-time thermodynamic calculations
              </p>
            </div>
            <div className="text-sm text-gray-500">
              <div>Atmospheric Pressure: 101.325 kPa</div>
              <div>Elevation: Sea Level</div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            <p className="font-medium">Error:</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart Section - Spans 2 columns on large screens */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <PsychrometricChart
                dryBulbTemp={dryBulbTemp}
                relativeHumidity={relativeHumidity}
                onChartClick={handleChartClick}
                width={undefined} // Will be responsive
                height={600}
              />
            </div>
          </div>

          {/* Right Panel - Properties */}
          <div className="lg:col-span-1">
            <PropertyDisplay state={state} />
          </div>
        </div>

        {/* Control Panel - Full width below */}
        <div className="mt-6">
          <ControlPanel
            dryBulbTemp={dryBulbTemp}
            relativeHumidity={relativeHumidity}
            onDryBulbChange={setDryBulbTemp}
            onHumidityChange={setRelativeHumidity}
            onReset={reset}
          />
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-medium text-blue-900 mb-2">How to Use</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Use the sliders below to adjust dry bulb temperature and relative humidity</li>
            <li>• Click anywhere on the chart to set values directly</li>
            <li>• Hover over the chart to see coordinates</li>
            <li>• All psychrometric properties are calculated in real-time using ASHRAE standards</li>
            <li>• Click &quot;Show Secondary Properties&quot; to view additional thermodynamic values</li>
          </ul>
        </div>

        {/* Footer */}
        <footer className="mt-8 pt-8 border-t border-gray-200 text-center text-sm text-gray-600">
          <p>
            Built with Next.js 15, TypeScript, D3.js, and ASHRAE psychrometric formulas
          </p>
          <p className="mt-1">
            All calculations follow ASHRAE Fundamentals Handbook standards
          </p>
        </footer>
      </main>
    </div>
  );
}