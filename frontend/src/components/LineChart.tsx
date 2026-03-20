import React from 'react';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { MonthlyUnitsData } from '../../shared/types';

interface LineChartProps {
  data: MonthlyUnitsData[];
  loading?: boolean;
  error?: string | null;
  className?: string;
}

/**
 * LineChart - Reusable component for displaying monthly units shipped trend.
 *
 * Props:
 *  - data: MonthlyUnitsData[] (array of { month, units })
 *  - loading: boolean (shows spinner if true)
 *  - error: string | null (shows error message if present)
 *  - className: string (extra Tailwind classes)
 */
const LineChart: React.FC<LineChartProps> = ({ data, loading = false, error = null, className = '' }) => {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-100 px-4 py-4 ${className}`} data-testid="line-chart">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-700">Tendencia de Unidades (6 meses)</h3>
      </div>
      {loading ? (
        <div className="flex justify-center items-center h-48">
          <span className="animate-spin inline-block w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full" aria-label="Cargando..." />
        </div>
      ) : error ? (
        <div className="flex justify-center items-center h-48">
          <span className="text-red-500 text-base font-semibold" title={error}>Error al cargar datos</span>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <RechartsLineChart data={data} margin={{ top: 16, right: 24, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#6b7280" />
            <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" allowDecimals={false} />
            <Tooltip
              formatter={(value: number) => `${value} unidades`}
              labelFormatter={(label: string) => `Mes: ${label}`}
            />
            <Line type="monotone" dataKey="units" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
          </RechartsLineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default LineChart;
