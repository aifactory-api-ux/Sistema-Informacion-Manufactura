import { useState, useEffect, useCallback } from 'react';
import type { MonthlyUnitsData, PlantVolumeData } from '../../shared/types';
import { getUnitsByMonth, getVolumeByPlant } from '../services/chartService';

interface UseChartsResult {
  unitsByMonth: MonthlyUnitsData[];
  unitsLoading: boolean;
  unitsError: string | null;
  refetchUnits: () => void;
  plantVolumes: PlantVolumeData[];
  plantLoading: boolean;
  plantError: string | null;
  refetchPlant: () => void;
}

/**
 * useCharts - Hook to fetch and manage chart data (units by month, volume by plant).
 *
 * Returns:
 *   - unitsByMonth: MonthlyUnitsData[]
 *   - unitsLoading: boolean
 *   - unitsError: string | null
 *   - refetchUnits: () => void
 *   - plantVolumes: PlantVolumeData[]
 *   - plantLoading: boolean
 *   - plantError: string | null
 *   - refetchPlant: () => void
 */
export function useCharts(): UseChartsResult {
  // Units by month
  const [unitsByMonth, setUnitsByMonth] = useState<MonthlyUnitsData[]>([]);
  const [unitsLoading, setUnitsLoading] = useState<boolean>(true);
  const [unitsError, setUnitsError] = useState<string | null>(null);

  // Plant volume
  const [plantVolumes, setPlantVolumes] = useState<PlantVolumeData[]>([]);
  const [plantLoading, setPlantLoading] = useState<boolean>(true);
  const [plantError, setPlantError] = useState<string | null>(null);

  const fetchUnitsByMonth = useCallback(() => {
    setUnitsLoading(true);
    setUnitsError(null);
    getUnitsByMonth()
      .then((data) => {
        setUnitsByMonth(data);
        setUnitsError(null);
      })
      .catch((err) => {
        setUnitsError(err?.message || 'Error al cargar tendencia de unidades');
        setUnitsByMonth([]);
      })
      .finally(() => setUnitsLoading(false));
  }, []);

  const fetchPlantVolumes = useCallback(() => {
    setPlantLoading(true);
    setPlantError(null);
    getVolumeByPlant()
      .then((data) => {
        setPlantVolumes(data);
        setPlantError(null);
      })
      .catch((err) => {
        setPlantError(err?.message || 'Error al cargar volumen por planta');
        setPlantVolumes([]);
      })
      .finally(() => setPlantLoading(false));
  }, []);

  useEffect(() => {
    fetchUnitsByMonth();
    fetchPlantVolumes();
  }, [fetchUnitsByMonth, fetchPlantVolumes]);

  return {
    unitsByMonth,
    unitsLoading,
    unitsError,
    refetchUnits: fetchUnitsByMonth,
    plantVolumes,
    plantLoading,
    plantError,
    refetchPlant: fetchPlantVolumes,
  };
}
