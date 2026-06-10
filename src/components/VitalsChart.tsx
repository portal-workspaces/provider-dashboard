'use client';

import { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { VitalSign } from '@/types/clinical';

interface VitalsChartProps {
  vitals: VitalSign[];
}

type DateRange = '3m' | '6m' | '1y' | 'all';
type VitalMetric = 'bp' | 'hr' | 'temp' | 'weight';

const METRIC_CONFIG: Record<VitalMetric, {
  label: string;
  unit: string;
  lines: { key: string; color: string; label: string }[];
  referenceLines?: { value: number; label: string; color: string }[];
}> = {
  bp: {
    label: 'Blood Pressure',
    unit: 'mmHg',
    lines: [
      { key: 'systolicBP', color: '#dc2626', label: 'Systolic' },
      { key: 'diastolicBP', color: '#2563eb', label: 'Diastolic' },
    ],
    referenceLines: [
      { value: 140, label: 'Systolic target', color: '#fca5a5' },
      { value: 90, label: 'Diastolic target', color: '#93c5fd' },
    ],
  },
  hr: {
    label: 'Heart Rate',
    unit: 'bpm',
    lines: [{ key: 'heartRate', color: '#16a34a', label: 'Heart Rate' }],
    referenceLines: [
      { value: 100, label: 'Upper normal', color: '#86efac' },
      { value: 60, label: 'Lower normal', color: '#86efac' },
    ],
  },
  temp: {
    label: 'Temperature',
    unit: '°F',
    lines: [{ key: 'temperature', color: '#d97706', label: 'Temperature' }],
    referenceLines: [
      { value: 100.4, label: 'Fever threshold', color: '#fcd34d' },
    ],
  },
  weight: {
    label: 'Weight',
    unit: 'lbs',
    lines: [{ key: 'weight', color: '#7c3aed', label: 'Weight' }],
  },
};

export default function VitalsChart({ vitals }: VitalsChartProps) {
  const [selectedMetric, setSelectedMetric] = useState<VitalMetric>('bp');
  const [dateRange, setDateRange] = useState<DateRange>('1y');

  const filteredVitals = useMemo(() => {
    const now = new Date();
    let cutoff: Date;

    switch (dateRange) {
      case '3m':
        cutoff = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        break;
      case '6m':
        cutoff = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
        break;
      case '1y':
        cutoff = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        break;
      case 'all':
      default:
        cutoff = new Date(0);
    }

    return vitals
      .filter((v) => new Date(v.timestamp) >= cutoff)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .map((v) => ({
        ...v,
        date: new Date(v.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        fullDate: new Date(v.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      }));
  }, [vitals, dateRange]);

  const config = METRIC_CONFIG[selectedMetric];

  return (
    <div className="card">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Vitals Trending</h3>
        <div className="flex items-center gap-3">
          {/* Metric selector */}
          <div className="flex rounded-lg border border-surface-border">
            {(Object.keys(METRIC_CONFIG) as VitalMetric[]).map((metric) => (
              <button
                key={metric}
                onClick={() => setSelectedMetric(metric)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors first:rounded-l-lg last:rounded-r-lg ${
                  selectedMetric === metric
                    ? 'bg-clinical-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {METRIC_CONFIG[metric].label}
              </button>
            ))}
          </div>

          {/* Date range selector */}
          <div className="flex rounded-lg border border-surface-border">
            {(['3m', '6m', '1y', 'all'] as DateRange[]).map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors first:rounded-l-lg last:rounded-r-lg ${
                  dateRange === range
                    ? 'bg-gray-800 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {range === 'all' ? 'All' : range.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredVitals.length > 0 ? (
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={filteredVitals} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12, fill: '#6b7280' }}
              tickLine={false}
              axisLine={{ stroke: '#e2e8f0' }}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#6b7280' }}
              tickLine={false}
              axisLine={{ stroke: '#e2e8f0' }}
              label={{ value: config.unit, angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#9ca3af' } }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                fontSize: '13px',
              }}
              labelFormatter={(_, payload) => {
                if (payload && payload[0]) {
                  return `Date: ${(payload[0].payload as Record<string, string>).fullDate}`;
                }
                return '';
              }}
              formatter={(value: number, name: string) => {
                const line = config.lines.find((l) => l.key === name);
                return [`${value} ${config.unit}`, line?.label || name];
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px' }}
              formatter={(value: string) => {
                const line = config.lines.find((l) => l.key === value);
                return line?.label || value;
              }}
            />
            {config.referenceLines?.map((ref) => (
              <ReferenceLine
                key={ref.label}
                y={ref.value}
                stroke={ref.color}
                strokeDasharray="5 5"
                label={{ value: ref.label, fill: '#9ca3af', fontSize: 10, position: 'right' }}
              />
            ))}
            {config.lines.map((line) => (
              <Line
                key={line.key}
                type="monotone"
                dataKey={line.key}
                stroke={line.color}
                strokeWidth={2}
                dot={{ r: 4, fill: line.color }}
                activeDot={{ r: 6, fill: line.color }}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-64 items-center justify-center">
          <p className="text-sm text-gray-400">No vitals data available for the selected time range.</p>
        </div>
      )}
    </div>
  );
}
