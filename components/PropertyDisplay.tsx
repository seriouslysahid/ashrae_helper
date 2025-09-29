'use client';

import React, { useState } from 'react';
import { Info, ChevronDown, ChevronUp } from 'lucide-react';
import { PsychrometricState } from '@/lib/psychrometric';
import { cn } from '@/lib/utils';
import 'katex/dist/katex.min.css';
import { InlineMath } from 'react-katex';

interface PropertyDisplayProps {
  state: PsychrometricState;
  className?: string;
}

interface PropertyItemProps {
  label: string;
  value: string | number;
  unit: string;
  formula?: string;
  tooltip?: string;
  isPrimary?: boolean;
}

const PropertyItem: React.FC<PropertyItemProps> = ({
  label,
  value,
  unit,
  formula,
  tooltip,
  isPrimary = true,
}) => {
  const [showFormula, setShowFormula] = useState(false);

  return (
    <div className={cn('space-y-1', isPrimary ? 'pb-3 border-b border-gray-100' : 'py-2')}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-1.5">
          <span className={cn(
            'font-medium',
            isPrimary ? 'text-sm text-gray-700' : 'text-xs text-gray-600'
          )}>
            {label}
          </span>
          {tooltip && (
            <div className="group relative">
              <Info className="w-3 h-3 text-gray-400 cursor-help" />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                {tooltip}
                <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-0 h-0 border-4 border-transparent border-t-gray-800"></div>
              </div>
            </div>
          )}
          {formula && (
            <button
              onClick={() => setShowFormula(!showFormula)}
              className="ml-1 text-gray-400 hover:text-gray-600"
            >
              {showFormula ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          )}
        </div>
        <div className="text-right">
          <span className={cn(
            'font-mono',
            isPrimary ? 'text-sm font-semibold text-gray-900' : 'text-xs text-gray-700'
          )}>
            {typeof value === 'number' ? value.toFixed(isPrimary ? 3 : 2) : value}
          </span>
          <span className={cn(
            'ml-1',
            isPrimary ? 'text-sm text-gray-500' : 'text-xs text-gray-500'
          )}>
            {unit}
          </span>
        </div>
      </div>
      {formula && showFormula && (
        <div className="mt-2 p-2 bg-gray-50 rounded text-xs overflow-x-auto">
          <InlineMath math={formula} />
        </div>
      )}
    </div>
  );
};

const PropertyDisplay: React.FC<PropertyDisplayProps> = ({ state, className }) => {
  const [showSecondary, setShowSecondary] = useState(false);

  return (
    <div className={cn('bg-white rounded-lg border border-gray-200', className)}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Psychrometric Properties</h2>
      </div>

      {/* Primary Properties */}
      <div className="px-6 py-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">
          Primary Properties
        </h3>

        <PropertyItem
          label="Dry Bulb Temperature"
          value={state.dryBulbTemp}
          unit="°C"
          tooltip="Temperature measured by a standard thermometer"
          formula="T_{db}"
        />

        <PropertyItem
          label="Relative Humidity"
          value={state.relativeHumidity}
          unit="%"
          tooltip="Ratio of partial pressure to saturation pressure"
          formula="RH = \\frac{p_w}{p_{ws}} \\times 100\\%"
        />

        <PropertyItem
          label="Wet Bulb Temperature"
          value={state.wetBulbTemp}
          unit="°C"
          tooltip="Temperature measured by a thermometer with wet wick"
          formula="T_{wb}"
        />

        <PropertyItem
          label="Dew Point Temperature"
          value={state.dewPointTemp}
          unit="°C"
          tooltip="Temperature at which condensation begins"
          formula="T_{dp}"
        />

        <PropertyItem
          label="Humidity"
          value={state.humidityRatio}
          unit="kg water vapour/kg dry air"
          tooltip="Mass of water vapour per unit mass of dry air"
          formula="W = 0.622 \\frac{p_w}{P - p_w}"
        />

        <PropertyItem
          label="Specific Enthalpy of Moist Air"
          value={state.specificEnthalpy}
          unit="kJ/kg dry air"
          tooltip="Total energy content per unit mass of dry air"
          formula="h = c_{p,a} T + W(h_{fg} + c_{p,v} T)"
        />

        <PropertyItem
          label="Humid (Specific) Volume"
          value={state.specificVolume}
          unit="m³/kg dry air"
          tooltip="Volume per unit mass of dry air"
          formula="v = \\frac{R_a T_K}{P}(1 + 1.608W)"
        />
      </div>

      {/* Secondary Properties Toggle */}
      <div className="px-6 pb-2">
        <button
          onClick={() => setShowSecondary(!showSecondary)}
          className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          {showSecondary ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {showSecondary ? 'Hide' : 'Show'} Secondary Properties
        </button>
      </div>

      {/* Secondary Properties */}
      {showSecondary && (
        <div className="px-6 pb-4 space-y-2 border-t border-gray-100 pt-4">
          <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">
            Secondary Properties
          </h3>

          <PropertyItem
            label="Saturation Pressure"
            value={state.saturationPressure}
            unit="Pa"
            tooltip="Vapor pressure at saturation"
            formula="\\ln(p_{ws}) = \\frac{C_8}{T} + C_9 + C_{10}T + ..."
            isPrimary={false}
          />

          <PropertyItem
            label="Partial Pressure"
            value={state.partialPressure}
            unit="Pa"
            tooltip="Partial pressure of water vapor"
            formula="p_w = RH \\times p_{ws}"
            isPrimary={false}
          />

          <PropertyItem
            label="Molar Humidity"
            value={state.molarHumidity}
            unit="mol/mol"
            tooltip="Molar ratio of water vapor to dry air"
            formula="Y = W \\frac{M_a}{M_w}"
            isPrimary={false}
          />

          <PropertyItem
            label="Humid Heat"
            value={state.humidHeat}
            unit="kJ/kg·K"
            tooltip="Specific heat of moist air"
            formula="c_s = c_{p,a} + c_{p,v} W"
            isPrimary={false}
          />

          <PropertyItem
            label="Molal Humidity (Absolute)"
            value={state.molalHumidity}
            unit="kg/m³"
            tooltip="Mass of water vapor per unit volume of moist air"
            formula="\\rho_w = \\frac{W}{v}"
            isPrimary={false}
          />
        </div>
      )}

      {/* Footer with constants */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-600">
        <div className="font-medium mb-1">Constants:</div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          <div>P = 101.325 kPa (sea level)</div>
          <div>R<sub>a</sub> = 287.055 J/(kg·K)</div>
          <div>c<sub>p,a</sub> = 1.005 kJ/(kg·K)</div>
          <div>c<sub>p,v</sub> = 1.884 kJ/(kg·K)</div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDisplay;