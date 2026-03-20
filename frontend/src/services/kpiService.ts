import axios, { AxiosError } from 'axios';
import type { KPI } from 'shared/types';

// API base URL from Vite env
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Fetches KPI metrics from the backend API.
 * @returns Promise<KPI>
 * @throws AxiosError if the request fails
 */
export async function fetchKPIs(): Promise<KPI> {
  try {
    const response = await axios.get<KPI>(`${API_BASE_URL}/api/kpis`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      // Attach backend error message if present
      const msg = error.response?.data?.detail || error.message || 'Failed to fetch KPIs';
      throw new Error(msg);
    }
    throw error;
  }
}
