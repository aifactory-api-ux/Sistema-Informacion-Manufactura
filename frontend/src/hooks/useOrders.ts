import { useState, useEffect, useCallback } from 'react';
import { Order, OrderCreate, OrderStatus, PaginatedResponse } from 'shared/types';
import { getOrders, createOrder } from '../services/orderService';

interface UseOrdersOptions {
  status?: OrderStatus | '';
  perPage?: number;
}

interface UseOrdersResult {
  orders: Order[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  fetchOrders: (page?: number, status?: OrderStatus | '') => Promise<void>;
  createOrder: (order: OrderCreate) => Promise<{ success: boolean; error?: string }>;
  setPage: (page: number) => void;
  setStatus: (status: OrderStatus | '') => void;
  status: OrderStatus | '';
}

export function useOrders(options?: UseOrdersOptions): UseOrdersResult {
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [perPage] = useState(options?.perPage || 10);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState<OrderStatus | ''>(options?.status || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async (pageOverride?: number, statusOverride?: OrderStatus | '') => {
    setLoading(true);
    setError(null);
    try {
      const currentPage = pageOverride || page;
      const currentStatus = typeof statusOverride !== 'undefined' ? statusOverride : status;
      const resp: PaginatedResponse<Order> = await getOrders({
        page: currentPage,
        per_page: perPage,
        status: currentStatus || undefined,
      });
      setOrders(resp.items);
      setTotal(resp.total);
      setTotalPages(resp.total_pages);
      setPage(resp.page);
    } catch (e: any) {
      setError(e?.message || 'Error al cargar órdenes');
    } finally {
      setLoading(false);
    }
  }, [page, perPage, status]);

  useEffect(() => {
    fetchOrders(1, status);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, perPage]);

  const createOrderHandler = useCallback(async (order: OrderCreate) => {
    setLoading(true);
    setError(null);
    try {
      await createOrder(order);
      // After creation, reload first page
      await fetchOrders(1, status);
      setPage(1);
      return { success: true };
    } catch (e: any) {
      setError(e?.response?.data?.detail || e?.message || 'Error al crear orden');
      return { success: false, error: e?.response?.data?.detail || e?.message };
    } finally {
      setLoading(false);
    }
  }, [fetchOrders, status]);

  const setPageHandler = (newPage: number) => {
    setPage(newPage);
    fetchOrders(newPage, status);
  };

  const setStatusHandler = (newStatus: OrderStatus | '') => {
    setStatus(newStatus);
    setPage(1);
    fetchOrders(1, newStatus);
  };

  return {
    orders,
    total,
    page,
    perPage,
    totalPages,
    loading,
    error,
    fetchOrders,
    createOrder: createOrderHandler,
    setPage: setPageHandler,
    setStatus: setStatusHandler,
    status,
  };
}
