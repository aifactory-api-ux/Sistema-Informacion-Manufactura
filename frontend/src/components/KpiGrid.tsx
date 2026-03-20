import React from 'react';
import KpiCard from './KpiCard';
import type { KPI } from '../../shared/types';

interface KpiGridProps {
  kpi: KPI | null;
  loading?: boolean;
  error?: string | null;
}

/**
 * KpiGrid - Responsive grid of 4 KPI cards for dashboard.
 *
 * Props:
 *  - kpi: KPI | null (the KPI data)
 *  - loading: boolean (shows spinner if true)
 *  - error: string | null (shows error message if present)
 */
const KPI_LABELS: Record<keyof KPI, string> = {
  total_units: 'Unidades Totales',
  orders_delivered: 'Órdenes Entregadas',
  fulfillment_rate: 'Tasa de Cumplimiento',
  avg_delivery_time_days: 'Tiempo Promedio de Entrega',
};

const KPI_ICONS: Record<keyof KPI, React.ReactNode> = {
  total_units: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="7" width="18" height="13" rx="2" className="fill-blue-100 stroke-blue-500" />
      <rect x="7" y="3" width="10" height="4" rx="1" className="fill-blue-200 stroke-blue-500" />
    </svg>
  ),
  orders_delivered: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 13l4 4L19 7" className="stroke-green-500" />
    </svg>
  ),
  fulfillment_rate: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" className="stroke-blue-500" />
      <path d="M12 6v6l4 2" className="stroke-blue-500" />
    </svg>
  ),
  avg_delivery_time_days: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" className="stroke-yellow-500" />
      <path d="M12 8v4l3 3" className="stroke-yellow-500" />
    </svg>
  ),
};

function formatPercent(value: number): string {
  return (value * 100).toFixed(1) + '%';
}

function formatDays(value: number): string {
  return value.toFixed(1) + ' días';
}

const KPI_FORMATTERS: Partial<Record<keyof KPI, (v: number) => string>> = {
  fulfillment_rate: formatPercent,
  avg_delivery_time_days: formatDays,
};

const KPI_KEYS: (keyof KPI)[] = [
  'total_units',
  'orders_delivered',
  'fulfillment_rate',
  'avg_delivery_time_days',
];

const KpiGrid: React.FC<KpiGridProps> = ({ kpi, loading = false, error = null }) => {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
      data-testid="kpi-grid"
    >
      {KPI_KEYS.map((key) => (
        <KpiCard
          key={key}
          label={KPI_LABELS[key]}
          value={
            loading || error || !kpi
              ? ''
              : KPI_FORMATTERS[key]
              ? KPI_FORMATTERS[key]((kpi as KPI)[key])
              : (kpi as KPI)[key]
          }
          icon={KPI_ICONS[key]}
          loading={loading}
          error={error}
        />
      ))}
    </div>
  );
};

export default KpiGrid;
