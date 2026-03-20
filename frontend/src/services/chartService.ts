import axios from 'axios';
import type { MonthlyUnitsData, PlantVolumeData } from 'shared/types';

// Get API base URL from Vite env
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Fetch monthly units data for the last 6 months.
 * GET /api/charts/units-by-month
 */
export async function fetchMonthlyUnitsData(): Promise<MonthlyUnitsData[]> {
  const url = `${API_BASE_URL}/api/charts/units-by-month`;
  const response = await axios.get<MonthlyUnitsData[]>(url);
  return response.data;
}

/**
 * Fetch plant volume data (total units shipped per plant).
 * GET /api/charts/volume-by-plant
 */
export async function fetchPlantVolumeData(): Promise<PlantVolumeData[]> {
  const url = `${API_BASE_URL}/api/charts/volume-by-plant`;
  const response = await axios.get<PlantVolumeData[]>(url);
  return response.data;
}
