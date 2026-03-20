import React from 'react';

interface KpiCardProps {
  label: string;
  value: number | string;
  icon?: React.ReactNode;
  loading?: boolean;
  error?: string | null;
  className?: string;
}

/**
 * KpiCard - Reusable card for displaying a single KPI metric.
 *
 * Props:
 *  - label: string (displayed as the KPI name)
 *  - value: number | string (the value to show)
 *  - icon: optional ReactNode (icon to show at left/top)
 *  - loading: optional boolean (shows spinner if true)
 *  - error: optional string (shows error message if present)
 *  - className: optional string (extra Tailwind classes)
 */
const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  icon,
  loading = false,
  error = null,
  className = '',
}) => {
  return (
    <div
      className={`bg-white rounded-lg shadow-sm border border-gray-100 px-5 py-4 flex flex-col justify-between min-h-[110px] ${className}`}
      data-testid="kpi-card"
    >
      <div className="flex items-center gap-3 mb-2">
        {icon && (
          <span className="text-blue-500 text-2xl" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="text-gray-500 text-sm font-medium truncate">{label}</span>
      </div>
      <div className="flex-1 flex items-end">
        {loading ? (
          <span className="animate-spin inline-block w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full" aria-label="Cargando..." />
        ) : error ? (
          <span className="text-red-500 text-base font-semibold" title={error}>
            Error
          </span>
        ) : (
          <span className="text-2xl font-bold text-gray-900" data-testid="kpi-value">
            {value}
          </span>
        )}
      </div>
    </div>
  );
};

export default KpiCard;
