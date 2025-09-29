'use client';

import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as d3 from 'd3';
import { generateChartData, ChartLine, ChartBounds } from '@/lib/chartGenerator';
import { humidityRatio, CONSTANTS, calculatePsychrometricProperties } from '@/lib/psychrometric';

interface PsychrometricChartProps {
  dryBulbTemp: number;
  relativeHumidity: number;
  onChartClick?: (dbt: number, rh: number) => void;
  width?: number;
  height?: number;
  showPropertyMarkers?: boolean;
}

const PsychrometricChart: React.FC<PsychrometricChartProps> = ({
  dryBulbTemp,
  relativeHumidity,
  onChartClick,
  width: propWidth,
  height = 600,
  showPropertyMarkers = true,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number } | null>(null);
  const [dimensions, setDimensions] = useState({ width: 900, height });
  const chartDataRef = useRef<ReturnType<typeof generateChartData> | null>(null);

  // Handle responsive sizing
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        setDimensions({
          width: propWidth || containerWidth,
          height,
        });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [propWidth, height]);

  const margin = useMemo(() => ({ top: 40, right: 60, bottom: 60, left: 80 }), []);
  const innerWidth = dimensions.width - margin.left - margin.right;
  const innerHeight = dimensions.height - margin.top - margin.bottom;

  // Generate chart data once
  useEffect(() => {
    if (!chartDataRef.current) {
      chartDataRef.current = generateChartData();
    }
  }, []);

  // Main chart rendering
  useEffect(() => {
    if (!svgRef.current || !chartDataRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const chartData = chartDataRef.current;

    // Create scales
    const xScale = d3.scaleLinear()
      .domain([chartData.bounds.minTemp, chartData.bounds.maxTemp])
      .range([0, innerWidth]);

    const yScale = d3.scaleLinear()
      .domain([chartData.bounds.minHumidity, chartData.bounds.maxHumidity])
      .range([innerHeight, 0]);

    // Create main group
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Add grid lines
    const xGrid = d3.axisBottom(xScale)
      .tickSize(innerHeight)
      .tickFormat(() => '')
      .ticks(12);

    const yGrid = d3.axisLeft(yScale)
      .tickSize(-innerWidth)
      .tickFormat(() => '')
      .ticks(10);

    g.append('g')
      .attr('class', 'grid x-grid')
      .attr('transform', `translate(0,0)`)
      .call(xGrid)
      .style('stroke-dasharray', '2,2')
      .style('opacity', 0.2);

    g.append('g')
      .attr('class', 'grid y-grid')
      .call(yGrid)
      .style('stroke-dasharray', '2,2')
      .style('opacity', 0.2);

    // Create line generator
    const lineGenerator = d3.line<{ x: number; y: number }>()
      .x(d => xScale(d.x))
      .y(d => yScale(d.y))
      .curve(d3.curveNatural);

    // Draw relative humidity curves
    const rhGroup = g.append('g').attr('class', 'rh-curves');
    chartData.rhCurves.forEach((curve: ChartLine) => {
      rhGroup.append('path')
        .datum(curve.points)
        .attr('d', lineGenerator)
        .attr('fill', 'none')
        .attr('stroke', '#3b82f6')
        .attr('stroke-width', curve.value === 100 ? 2 : 1)
        .attr('opacity', curve.value === 100 ? 1 : 0.6)
        .attr('class', `rh-curve rh-${curve.value}`);

      // Add labels for RH curves
      if (curve.points.length > 0 && curve.value % 20 === 0) {
        const lastPoint = curve.points[curve.points.length - 1];
        rhGroup.append('text')
          .attr('x', xScale(lastPoint.x) + 5)
          .attr('y', yScale(lastPoint.y))
          .attr('font-size', '10px')
          .attr('fill', '#3b82f6')
          .text(curve.label);
      }
    });

    // Draw wet bulb lines
    const wbGroup = g.append('g').attr('class', 'wb-lines');
    chartData.wetBulbLines.forEach((line: ChartLine) => {
      wbGroup.append('path')
        .datum(line.points)
        .attr('d', lineGenerator)
        .attr('fill', 'none')
        .attr('stroke', '#10b981')
        .attr('stroke-width', 0.8)
        .attr('opacity', 0.5)
        .attr('stroke-dasharray', '4,2')
        .attr('class', `wb-line wb-${line.value}`);
    });

    // Draw enthalpy lines
    const enthalpyGroup = g.append('g').attr('class', 'enthalpy-lines');
    chartData.enthalpyLines.forEach((line: ChartLine) => {
      enthalpyGroup.append('path')
        .datum(line.points)
        .attr('d', lineGenerator)
        .attr('fill', 'none')
        .attr('stroke', '#f59e0b')
        .attr('stroke-width', 0.8)
        .attr('opacity', 0.4)
        .attr('stroke-dasharray', '2,3')
        .attr('class', `enthalpy-line enthalpy-${line.value}`);
    });

    // Draw specific volume lines
    const volumeGroup = g.append('g').attr('class', 'volume-lines');
    chartData.volumeLines.forEach((line: ChartLine) => {
      volumeGroup.append('path')
        .datum(line.points)
        .attr('d', lineGenerator)
        .attr('fill', 'none')
        .attr('stroke', '#8b5cf6')
        .attr('stroke-width', 0.8)
        .attr('opacity', 0.3)
        .attr('stroke-dasharray', '1,2')
        .attr('class', `volume-line volume-${line.value}`);
    });

    // Add axes
    const xAxis = d3.axisBottom(xScale)
      .ticks(12)
      .tickFormat(d => `${d}°C`);

    const yAxis = d3.axisLeft(yScale)
      .ticks(10)
      .tickFormat(d => `${(d as number).toFixed(3)}`);

    g.append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis);

    g.append('g')
      .attr('class', 'y-axis')
      .call(yAxis);

    // Add axis labels
    g.append('text')
      .attr('class', 'x-label')
      .attr('text-anchor', 'middle')
      .attr('x', innerWidth / 2)
      .attr('y', innerHeight + 45)
      .text('DRY BULB TEMPERATURE °C')
      .style('font-size', '14px')
      .style('font-weight', 'bold');

    g.append('text')
      .attr('class', 'y-label')
      .attr('text-anchor', 'middle')
      .attr('transform', `translate(${-50},${innerHeight / 2}) rotate(-90)`)
      .text('HUMIDITY RATIO - kg moisture per kg dry air')
      .style('font-size', '14px')
      .style('font-weight', 'bold');

    // Add title
    g.append('text')
      .attr('class', 'chart-title')
      .attr('text-anchor', 'middle')
      .attr('x', innerWidth / 2)
      .attr('y', -25)
      .text('ASHRAE PSYCHROMETRIC CHART NO. 1')
      .style('font-size', '16px')
      .style('font-weight', 'bold');

    // Add subtitle
    g.append('text')
      .attr('class', 'chart-subtitle')
      .attr('text-anchor', 'middle')
      .attr('x', innerWidth / 2)
      .attr('y', -10)
      .text('NORMAL TEMPERATURE - SEA LEVEL - BAROMETRIC PRESSURE: 101.325 kPa')
      .style('font-size', '12px')
      .style('font-weight', 'normal');

    // Add interactive overlay
    const overlay = g.append('rect')
      .attr('class', 'overlay')
      .attr('width', innerWidth)
      .attr('height', innerHeight)
      .style('fill', 'none')
      .style('pointer-events', 'all');

    // Add hover interaction
    overlay.on('mousemove', function(event) {
      const [mouseX, mouseY] = d3.pointer(event);
      const dbt = xScale.invert(mouseX);
      const w = yScale.invert(mouseY);

      // Check if point is valid (below saturation)
      const wSat = humidityRatio(dbt, 100, CONSTANTS.P);
      if (w <= wSat && w >= 0) {
        setHoveredPoint({ x: dbt, y: w });
      } else {
        setHoveredPoint(null);
      }
    })
    .on('mouseleave', () => {
      setHoveredPoint(null);
    })
    .on('click', function(event) {
      if (onChartClick) {
        const [mouseX, mouseY] = d3.pointer(event);
        const dbt = xScale.invert(mouseX);
        const w = yScale.invert(mouseY);

        // Calculate RH from DBT and W
        const wSat = humidityRatio(dbt, 100, CONSTANTS.P);
        if (w <= wSat && w >= 0) {
          const pw = CONSTANTS.P * w / (0.62198 + w);
          const psat = CONSTANTS.P * wSat / (0.62198 + wSat);
          const rh = (pw / psat) * 100;
          onChartClick(dbt, rh);
        }
      }
    });

    // Calculate all psychrometric properties for current state
    const currentState = calculatePsychrometricProperties(dryBulbTemp, relativeHumidity, CONSTANTS.P);
    const W_current = currentState.humidityRatio;

    // Property markers configuration
    const propertyMarkers = [
      {
        label: 'DBT',
        value: currentState.dryBulbTemp,
        x: currentState.dryBulbTemp,
        y: W_current,
        color: '#ef4444',
        symbol: 'circle',
        size: 8,
        description: `Dry Bulb: ${currentState.dryBulbTemp.toFixed(1)}°C`
      },
      {
        label: 'WBT',
        value: currentState.wetBulbTemp,
        x: currentState.wetBulbTemp,
        y: W_current,
        color: '#10b981',
        symbol: 'square',
        size: 7,
        description: `Wet Bulb: ${currentState.wetBulbTemp.toFixed(1)}°C`
      },
      {
        label: 'DPT',
        value: currentState.dewPointTemp,
        x: currentState.dewPointTemp,
        y: W_current,
        color: '#3b82f6',
        symbol: 'triangle',
        size: 8,
        description: `Dew Point: ${currentState.dewPointTemp.toFixed(1)}°C`
      }
    ];

    // Add property value indicators
    const propertyIndicators = [
      {
        label: 'W',
        value: `${(W_current * 1000).toFixed(2)} g/kg`,
        color: '#f59e0b',
        position: { x: 10, y: 30 }
      },
      {
        label: 'h',
        value: `${currentState.specificEnthalpy.toFixed(1)} kJ/kg`,
        color: '#8b5cf6',
        position: { x: 10, y: 50 }
      },
      {
        label: 'v',
        value: `${currentState.specificVolume.toFixed(3)} m³/kg`,
        color: '#ec4899',
        position: { x: 10, y: 70 }
      }
    ];

    // Draw property markers if enabled
    if (showPropertyMarkers) {
      // Create markers group
      const markersGroup = g.append('g').attr('class', 'property-markers');

      // Draw temperature markers
      propertyMarkers.forEach((marker, index) => {
        const markerG = markersGroup.append('g')
          .attr('transform', `translate(${xScale(marker.x)}, ${yScale(marker.y)})`);

        // Draw marker symbol
        if (marker.symbol === 'circle') {
          markerG.append('circle')
            .attr('r', marker.size)
            .attr('fill', marker.color)
            .attr('stroke', '#fff')
            .attr('stroke-width', 2)
            .style('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))');
        } else if (marker.symbol === 'square') {
          markerG.append('rect')
            .attr('x', -marker.size)
            .attr('y', -marker.size)
            .attr('width', marker.size * 2)
            .attr('height', marker.size * 2)
            .attr('fill', marker.color)
            .attr('stroke', '#fff')
            .attr('stroke-width', 2)
            .style('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))');
        } else if (marker.symbol === 'triangle') {
          markerG.append('path')
            .attr('d', `M0,-${marker.size} L${marker.size},${marker.size} L-${marker.size},${marker.size} Z`)
            .attr('fill', marker.color)
            .attr('stroke', '#fff')
            .attr('stroke-width', 2)
            .style('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))');
        }

        // Add label
        markerG.append('text')
          .attr('x', 0)
          .attr('y', -marker.size - 5)
          .attr('text-anchor', 'middle')
          .attr('font-size', '10px')
          .attr('font-weight', 'bold')
          .attr('fill', marker.color)
          .text(marker.label);

        // Add value tooltip
        markerG.append('title')
          .text(marker.description);
      });

      // Add property value display panel
      const panelG = g.append('g')
        .attr('class', 'property-panel')
        .attr('transform', 'translate(10, 10)');

      // Background for panel
      panelG.append('rect')
        .attr('width', 150)
        .attr('height', 85)
        .attr('fill', 'white')
        .attr('stroke', '#e5e7eb')
        .attr('stroke-width', 1)
        .attr('rx', 4)
        .style('opacity', 0.95);

      // Panel title
      panelG.append('text')
        .attr('x', 75)
        .attr('y', 15)
        .attr('text-anchor', 'middle')
        .attr('font-size', '11px')
        .attr('font-weight', 'bold')
        .attr('fill', '#374151')
        .text('Current Properties');

      // Add property values
      propertyIndicators.forEach((prop, index) => {
        const propG = panelG.append('g')
          .attr('transform', `translate(${prop.position.x}, ${prop.position.y})`);

        propG.append('text')
          .attr('x', 0)
          .attr('y', 0)
          .attr('font-size', '10px')
          .attr('font-weight', 'bold')
          .attr('fill', prop.color)
          .text(`${prop.label}:`);

        propG.append('text')
          .attr('x', 20)
          .attr('y', 0)
          .attr('font-size', '10px')
          .attr('fill', '#4b5563')
          .text(prop.value);
      });

      // Connect markers with dashed lines to show relationships
      const connectionsGroup = g.append('g').attr('class', 'marker-connections');

      // Draw vertical lines from markers to humidity ratio line
      propertyMarkers.forEach((marker) => {
        connectionsGroup.append('line')
          .attr('x1', xScale(marker.x))
          .attr('y1', yScale(W_current))
          .attr('x2', xScale(marker.x))
          .attr('y2', innerHeight)
          .attr('stroke', marker.color)
          .attr('stroke-width', 0.5)
          .attr('stroke-dasharray', '2,2')
          .attr('opacity', 0.4);
      });
    } else {
      // Simple state point when property markers are disabled
      const statePoint = g.append('circle')
        .attr('cx', xScale(dryBulbTemp))
        .attr('cy', yScale(W_current))
        .attr('r', 6)
        .attr('fill', '#ef4444')
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .style('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))');
    }

    // Add hover indicator
    if (hoveredPoint) {
      g.append('circle')
        .attr('cx', xScale(hoveredPoint.x))
        .attr('cy', yScale(hoveredPoint.y))
        .attr('r', 4)
        .attr('fill', 'none')
        .attr('stroke', '#666')
        .attr('stroke-width', 1)
        .style('pointer-events', 'none');

      // Add hover tooltip
      const tooltipG = g.append('g')
        .attr('class', 'tooltip')
        .attr('transform', `translate(${xScale(hoveredPoint.x)},${yScale(hoveredPoint.y)})`);

      const rect = tooltipG.append('rect')
        .attr('x', 10)
        .attr('y', -20)
        .attr('width', 140)
        .attr('height', 35)
        .attr('fill', 'white')
        .attr('stroke', '#ccc')
        .attr('rx', 3);

      tooltipG.append('text')
        .attr('x', 15)
        .attr('y', -5)
        .attr('font-size', '11px')
        .text(`DBT: ${hoveredPoint.x.toFixed(1)}°C`);

      tooltipG.append('text')
        .attr('x', 15)
        .attr('y', 8)
        .attr('font-size', '11px')
        .text(`W: ${hoveredPoint.y.toFixed(4)} kg/kg`);
    }

  }, [dryBulbTemp, relativeHumidity, innerWidth, innerHeight, margin, onChartClick, hoveredPoint, dimensions]);

  return (
    <div ref={containerRef} className="relative w-full">
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        className="bg-white border border-gray-300 rounded-lg shadow-sm w-full"
      />
      {/* Enhanced Legend */}
      <div className="absolute top-2 right-2 bg-white/95 p-3 rounded-md text-xs space-y-2 shadow-md">
        <div className="font-bold text-gray-700 mb-1">Chart Lines</div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-blue-500"></div>
          <span>Relative Humidity</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-green-500" style={{ borderTop: '2px dashed' }}></div>
          <span>Wet Bulb Temp</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-amber-500" style={{ borderTop: '2px dashed' }}></div>
          <span>Enthalpy</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-purple-500" style={{ borderTop: '1px dashed' }}></div>
          <span>Specific Volume</span>
        </div>

        {showPropertyMarkers && (
          <>
            <div className="font-bold text-gray-700 mt-2 mb-1 pt-2 border-t">Property Markers</div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Dry Bulb (DBT)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500"></div>
              <span>Wet Bulb (WBT)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[10px] border-b-blue-500"></div>
              <span>Dew Point (DPT)</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PsychrometricChart;