import React from 'react';
import { useEffect, useState } from 'react';
import type { KPI, MonthlyUnitsData, PlantVolumeData } from '../../shared/types';
import { getKpis } from '../services/kpiService';
import { getUnitsByMonth, getVolumeByPlant } from '../services/chartService';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  Legend
} from 'recharts';

function formatPercent(value: number): string {
  return (value * 100).toFixed(1) + '%';
}

function formatDays(value: number): string {
  return value.toFixed(1) + ' días';
}

const KPI_LABELS: Record<keyof KPI, string> = {
  total_units: 'Unidades Totales',
  orders_delivered: 'Órdenes Entregadas',
  fulfillment_rate: 'Tasa de Cumplimiento',
  avg_delivery_time_days: 'Tiempo Promedio de Entrega',
};

const KPI_FORMATTERS: Partial<Record<keyof KPI, (v: number) => string>> = {
  fulfillment_rate: formatPercent,
  avg_delivery_time_days: formatDays,
};

function useDashboardData() {
  const [kpi, setKpi] = useState<KPI | null>(null);
  const [kpiLoading, setKpiLoading] = useState(true);
  const [kpiError, setKpiError] = useState<string | null>(null);

  const [unitsByMonth, setUnitsByMonth] = useState<MonthlyUnitsData[]>([]);
  const [unitsLoading, setUnitsLoading] = useState(true);
  const [unitsError, setUnitsError] = useState<string | null>(null);

  const [plantVolumes, setPlantVolumes] = useState<PlantVolumeData[]>([]);
  const [plantLoading, setPlantLoading] = useState(true);
  const [plantError, setPlantError] = useState<string | null>(null);

  useEffect(() => {
    setKpiLoading(true);
    setKpiError(null);
    getKpis()
      .then(setKpi)
      .catch((err) => setKpiError(err?.message || 'Error al cargar KPIs'))
      .finally(() => setKpiLoading(false));
  }, []);

  useEffect(() => {
    setUnitsLoading(true);
    setUnitsError(null);
    getUnitsByMonth()
      .then(setUnitsByMonth)
      .catch((err) => setUnitsError(err?.message || 'Error al cargar tendencia'))
      .finally(() => setUnitsLoading(false));
  }, []);

  useEffect(() => {
    setPlantLoading(true);
    setPlantError(null);
    getVolumeByPlant()
      .then(setPlantVolumes)
      .catch((err) => setPlantError(err?.message || 'Error al cargar volúmenes por planta'))
      .finally(() => setPlantLoading(false));
  }, []);

  return {
    kpi,
    kpiLoading,
    kpiError,
    unitsByMonth,
    unitsLoading,
    unitsError,
    plantVolumes,
    plantLoading,
    plantError,
  };
}

function KpiCard({ label, value, loading }: { label: string; value: string | number; loading: boolean }) {
  return (
    <div className="bg-white rounded-lg shadow p-4 flex flex-col items-center justify-center min-w-[140px] min-h-[90px]">
      <span className="text-gray-500 text-sm mb-1">{label}</span>
      {loading ? (
        <div className="h-7 flex items-center"><LoadingSpinner size={20} /></div>
      ) : (
        <span className="text-2xl font-bold text-gray-900">{value}</span>
      )}
    </div>
  );
}

function DashboardPage() {
  const {
    kpi,
    kpiLoading,
    kpiError,
    unitsByMonth,
    unitsLoading,
    unitsError,
    plantVolumes,
    plantLoading,
    plantError,
  } = useDashboardData();

  return (
    <div className="flex flex-col gap-6 px-4 py-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-2 text-gray-900">Dashboard de Distribución</h1>
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label={KPI_LABELS.total_units}
          value={kpi ? kpi.total_units : '--'}
          loading={kpiLoading}
        />
        <KpiCard
          label={KPI_LABELS.orders_delivered}
          value={kpi ? kpi.orders_delivered : '--'}
          loading={kpiLoading}
        />
        <KpiCard
          label={KPI_LABELS.fulfillment_rate}
          value={kpi ? formatPercent(kpi.fulfillment_rate) : '--'}
          loading={kpiLoading}
        />
        <KpiCard
          label={KPI_LABELS.avg_delivery_time_days}
          value={kpi ? formatDays(kpi.avg_delivery_time_days) : '--'}
          loading={kpiLoading}
        />
      </div>
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-2">
        <div className="bg-white rounded-lg shadow p-4 flex flex-col">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Tendencia de Unidades Enviadas (6 meses)</h2>
          {unitsError && <ErrorBanner message={unitsError} />}
          <div className="flex-1 min-h-[260px]">
            {unitsLoading ? (
              <div className="flex items-center justify-center h-full"><LoadingSpinner size={32} /></div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <RechartsLineChart data={unitsByMonth} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#6b7280" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" allowDecimals={false} />
                  <Tooltip formatter={(value: number) => `${value} unidades`} labelFormatter={(label: string) => `Mes: ${label}`} />
                  <Line type="monotone" dataKey="units" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </RechartsLineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 flex flex-col">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Volumen por Planta</h2>
          {plantError && <ErrorBanner message={plantError} />}
          <div className="flex-1 min-h-[260px]">
            {plantLoading ? (
              <div className="flex items-center justify-center h-full"><LoadingSpinner size={32} /></div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <RechartsBarChart data={plantVolumes} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="plant_name" tick={{ fontSize: 12 }} stroke="#6b7280" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" allowDecimals={false} />
                  <Tooltip formatter={(value: number) => `${value} unidades`} labelFormatter={(label: string) => `Planta: ${label}`} />
                  <Legend verticalAlign="top" height={28} iconType="rect" wrapperStyle={{ fontSize: 13 }} />
                  <Bar dataKey="total_units" name="Unidades" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
