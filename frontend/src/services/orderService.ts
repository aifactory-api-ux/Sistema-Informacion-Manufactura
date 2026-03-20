import axios from 'axios';
import type {
  Order,
  OrderCreate,
  OrderStatus,
  PaginatedResponse
} from 'shared/types';

// API base URL from Vite env
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface FetchOrdersParams {
  page?: number;
  per_page?: number;
  status?: OrderStatus | null;
}

/**
 * Fetch paginated orders from the backend API.
 * @param params { page, per_page, status }
 * @returns Promise<PaginatedResponse<Order>>
 */
export async function fetchOrders(params: FetchOrdersParams = {}): Promise<PaginatedResponse<Order>> {
  try {
    const query = new URLSearchParams();
    if (params.page) query.append('page', params.page.toString());
    if (params.per_page) query.append('per_page', params.per_page.toString());
    if (params.status) query.append('status', params.status);
    const url = `${API_BASE_URL}/api/orders${query.toString() ? `?${query.toString()}` : ''}`;
    const response = await axios.get<PaginatedResponse<Order>>(url);
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.detail || error.message);
    }
    throw error;
  }
}

/**
 * Create a new order via the backend API.
 * @param order OrderCreate
 * @returns Promise<Order>
 */
export async function createOrder(order: OrderCreate): Promise<Order> {
  try {
    const response = await axios.post<Order>(`${API_BASE_URL}/api/orders`, order);
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.detail || error.message);
    }
    throw error;
  }
}
