import React from 'react';

interface ChartContainerProps {
  title: string;
  children: React.ReactNode;
  loading?: boolean;
  error?: string | null;
  className?: string;
}

/**
 * ChartContainer - Wrapper for chart visualizations with loading and error states.
 *
 * Props:
 *  - title: string (section title)
 *  - children: ReactNode (chart component)
 *  - loading: boolean (shows spinner if true)
 *  - error: string | null (shows error message if present)
 *  - className: string (extra Tailwind classes)
 */
const ChartContainer: React.FC<ChartContainerProps> = ({
  title,
  children,
  loading = false,
  error = null,
  className = '',
}) => {
  return (
    <div
      className={`bg-white rounded-lg shadow-sm border border-gray-100 px-4 py-4 ${className}`}
      data-testid="chart-container"
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-700">{title}</h3>
      </div>
      {loading ? (
        <div className="flex justify-center items-center h-48">
          <span
            className="animate-spin inline-block w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full"
            aria-label="Cargando..."
          />
        </div>
      ) : error ? (
        <div className="flex justify-center items-center h-48">
          <span className="text-red-500 text-base font-semibold" title={error}>
            Error al cargar datos
          </span>
        </div>
      ) : (
        children
      )}
    </div>
  );
};

export default ChartContainer;
