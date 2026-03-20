import { useState, useEffect, useCallback } from 'react';
import type { KPI } from '../../shared/types';
import { getKpis } from '../services/kpiService';

interface UseKpisResult {
  kpi: KPI | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * useKpis - Hook to fetch and manage KPI data from the backend.
 *
 * Returns:
 *   - kpi: KPI | null
 *   - loading: boolean
 *   - error: string | null
 *   - refetch: () => void
 */
export function useKpis(): UseKpisResult {
  const [kpi, setKpi] = useState<KPI | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchKpis = useCallback(() => {
    setLoading(true);
    setError(null);
    getKpis()
      .then((data) => {
        setKpi(data);
        setError(null);
      })
      .catch((err) => {
        setError(err?.message || 'Error al cargar KPIs');
        setKpi(null);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchKpis();
  }, [fetchKpis]);

  return { kpi, loading, error, refetch: fetchKpis };
}
