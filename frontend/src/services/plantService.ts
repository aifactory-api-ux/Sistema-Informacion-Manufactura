import axios from 'axios';
import type { Plant, PlantCreate } from 'shared/types';

// API base URL from Vite env
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Fetch all plants from the backend API.
 * @returns Promise<Plant[]>
 */
export async function fetchPlants(): Promise<Plant[]> {
  try {
    const response = await axios.get<Plant[]>(`${API_BASE_URL}/api/plants`);
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.detail || error.message);
    }
    throw error;
  }
}

/**
 * Create a new plant (not used in MVP, but provided for completeness).
 * @param plant PlantCreate
 * @returns Promise<Plant>
 */
export async function createPlant(plant: PlantCreate): Promise<Plant> {
  try {
    const response = await axios.post<Plant>(`${API_BASE_URL}/api/plants`, plant);
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.detail || error.message);
    }
    throw error;
  }
}
