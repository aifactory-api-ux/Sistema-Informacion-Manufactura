import React from 'react';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { PlantVolumeData } from '../../shared/types';

interface BarChartProps {
  data: PlantVolumeData[];
  loading?: boolean;
  error?: string | null;
  className?: string;
}

/**
 * BarChart - Reusable component for displaying plant volume distribution.
 *
 * Props:
 *  - data: PlantVolumeData[] (array of { plant_name, total_units })
 *  - loading: boolean (shows spinner if true)
 *  - error: string | null (shows error message if present)
 *  - className: string (extra Tailwind classes)
 */
const BarChart: React.FC<BarChartProps> = ({ data, loading = false, error = null, className = '' }) => {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-100 px-4 py-4 ${className}`} data-testid="bar-chart">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-700">Volumen por Planta</h3>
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
          <RechartsBarChart data={data} margin={{ top: 16, right: 24, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="plant_name" tick={{ fontSize: 12 }} stroke="#6b7280" />
            <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" allowDecimals={false} />
            <Tooltip
              formatter={(value: number) => `${value} unidades`}
              labelFormatter={(label: string) => `Planta: ${label}`}
            />
            <Legend verticalAlign="top" height={28} iconType="rect" wrapperStyle={{ fontSize: 13 }} />
            <Bar dataKey="total_units" name="Unidades" fill="#2563eb" radius={[4, 4, 0, 0]} />
          </RechartsBarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default BarChart;
