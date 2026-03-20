import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import type {
  Plant,
  PlantCreate,
  DistributionCenter,
  DistributionCenterCreate,
  Order,
  OrderCreate,
  KPI,
  MonthlyUnitsData,
  PlantVolumeData,
  PaginatedResponse,
  OrderStatus
} from 'shared/types';

// API base URL from Vite env
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

if (!API_BASE_URL) {
  throw new Error('VITE_API_URL environment variable is required');
}

const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  // withCredentials: false, // No auth in MVP
});

// --- API Service Functions ---

// Health check
export async function getHealth(): Promise<{ status: string }> {
  const res = await axiosInstance.get('/health');
  return res.data;
}

// Plants
export async function getPlants(): Promise<Plant[]> {
  const res = await axiosInstance.get<Plant[]>('/api/plants');
  return res.data;
}

// Distribution Centers
export async function getDistributionCenters(): Promise<DistributionCenter[]> {
  const res = await axiosInstance.get<DistributionCenter[]>('/api/distribution-centers');
  return res.data;
}

// Orders (paginated, optional status filter)
export interface GetOrdersParams {
  page?: number;
  per_page?: number;
  status?: OrderStatus;
}

export async function getOrders(params: GetOrdersParams = {}): Promise<PaginatedResponse<Order>> {
  const query: Record<string, string | number> = {};
  if (params.page) query.page = params.page;
  if (params.per_page) query.per_page = params.per_page;
  if (params.status) query.status = params.status;
  const res = await axiosInstance.get<PaginatedResponse<Order>>('/api/orders', { params: query });
  return res.data;
}

// Create Order
export async function createOrder(order: OrderCreate): Promise<Order> {
  const res = await axiosInstance.post<Order>('/api/orders', order);
  return res.data;
}

// KPIs
export async function getKPIs(): Promise<KPI> {
  const res = await axiosInstance.get<KPI>('/api/kpis');
  return res.data;
}

// Chart: Units by Month
export async function getUnitsByMonth(): Promise<MonthlyUnitsData[]> {
  const res = await axiosInstance.get<MonthlyUnitsData[]>('/api/charts/units-by-month');
  return res.data;
}

// Chart: Volume by Plant
export async function getVolumeByPlant(): Promise<PlantVolumeData[]> {
  const res = await axiosInstance.get<PlantVolumeData[]>('/api/charts/volume-by-plant');
  return res.data;
}

// --- Export axios instance for advanced use (e.g. interceptors) ---
export { axiosInstance as apiClient };
