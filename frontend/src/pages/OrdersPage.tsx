import React, { useEffect, useState, useCallback } from 'react';
import { Order, OrderCreate, OrderStatus, Plant, DistributionCenter, PaginatedResponse } from 'shared/types';
import { getOrders, createOrder } from '../services/orderService';
import { getPlants } from '../services/plantService';
import { getDistributionCenters } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import Toast from '../components/Toast';

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pendiente',
  in_transit: 'En tránsito',
  delivered: 'Entregada',
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  in_transit: 'bg-blue-100 text-blue-800 border-blue-300',
  delivered: 'bg-green-100 text-green-800 border-green-300',
};

const PER_PAGE = 10;

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString();
}

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block px-2 py-1 rounded border text-xs font-semibold ${STATUS_COLORS[status]}`}
      data-testid={`status-badge-${status}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

function Pagination({ page, totalPages, onPageChange }: { page: number; totalPages: number; onPageChange: (p: number) => void }) {
  if (totalPages <= 1) return null;
  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }
  return (
    <nav className="flex justify-center mt-4" aria-label="Paginación">
      <ul className="inline-flex -space-x-px">
        <li>
          <button
            className="px-3 py-1 rounded-l border border-gray-300 bg-white text-gray-500 hover:bg-gray-100 disabled:opacity-50"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            aria-label="Anterior"
          >
            &laquo;
          </button>
        </li>
        {pages.map((p) => (
          <li key={p}>
            <button
              className={`px-3 py-1 border border-gray-300 bg-white hover:bg-gray-100 ${p === page ? 'font-bold text-blue-600 bg-blue-50' : 'text-gray-700'}`}
              onClick={() => onPageChange(p)}
              aria-current={p === page ? 'page' : undefined}
            >
              {p}
            </button>
          </li>
        ))}
        <li>
          <button
            className="px-3 py-1 rounded-r border border-gray-300 bg-white text-gray-500 hover:bg-gray-100 disabled:opacity-50"
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
            aria-label="Siguiente"
          >
            &raquo;
          </button>
        </li>
      </ul>
    </nav>
  );
}

function OrdersTable({
  orders,
  loading,
  error,
}: {
  orders: Order[];
  loading: boolean;
  error: string | null;
}) {
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBanner message={error} />;
  if (!orders.length) return <div className="text-center text-gray-500 py-8">No hay órdenes registradas.</div>;
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border border-gray-200 bg-white rounded shadow-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">ID</th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Planta</th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Centro de Distribución</th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Unidades</th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Fecha Orden</th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Estado</th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Fecha Entrega</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-t border-gray-100 hover:bg-gray-50">
              <td className="px-3 py-2 text-sm text-gray-700">{order.id}</td>
              <td className="px-3 py-2 text-sm text-gray-700">{order.plant.name}</td>
              <td className="px-3 py-2 text-sm text-gray-700">{order.distribution_center.name}</td>
              <td className="px-3 py-2 text-sm text-gray-700">{order.units_shipped}</td>
              <td className="px-3 py-2 text-sm text-gray-700">{formatDate(order.order_date)}</td>
              <td className="px-3 py-2 text-sm">
                <StatusBadge status={order.status} />
              </td>
              <td className="px-3 py-2 text-sm text-gray-700">{formatDate(order.delivery_date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function validateOrderInput(
  input: OrderCreate,
  plants: Plant[],
  dcs: DistributionCenter[]
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!plants.find((p) => p.id === input.plant_id)) {
    errors.plant_id = 'Seleccione una planta válida.';
  }
  if (!dcs.find((d) => d.id === input.distribution_center_id)) {
    errors.distribution_center_id = 'Seleccione un centro de distribución válido.';
  }
  if (!input.units_shipped || input.units_shipped <= 0) {
    errors.units_shipped = 'Las unidades deben ser mayores a 0.';
  }
  if (!input.order_date) {
    errors.order_date = 'La fecha de orden es obligatoria.';
  } else {
    const today = new Date();
    const orderDate = new Date(input.order_date);
    if (orderDate > today) {
      errors.order_date = 'La fecha de orden no puede ser futura.';
    }
  }
  if (!input.status) {
    errors.status = 'El estado es obligatorio.';
  } else if (!['pending', 'in_transit', 'delivered'].includes(input.status)) {
    errors.status = 'Estado inválido.';
  }
  if (input.status === 'delivered') {
    if (!input.delivery_date) {
      errors.delivery_date = 'La fecha de entrega es obligatoria para órdenes entregadas.';
    } else {
      const orderDate = new Date(input.order_date);
      const deliveryDate = new Date(input.delivery_date);
      if (deliveryDate < orderDate) {
        errors.delivery_date = 'La fecha de entrega no puede ser anterior a la de orden.';
      }
    }
  } else {
    if (input.delivery_date) {
      errors.delivery_date = 'La fecha de entrega debe estar vacía salvo para entregadas.';
    }
  }
  return errors;
}

function OrderForm({
  plants,
  dcs,
  onCreated,
}: {
  plants: Plant[];
  dcs: DistributionCenter[];
  onCreated: (order: Order) => void;
}) {
  const [form, setForm] = useState<OrderCreate>({
    plant_id: plants.length ? plants[0].id : 0,
    distribution_center_id: dcs.length ? dcs[0].id : 0,
    units_shipped: 1,
    order_date: new Date().toISOString().slice(0, 10),
    status: 'pending',
    delivery_date: undefined,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    // Reset delivery_date if status changes
    if (form.status !== 'delivered' && form.delivery_date) {
      setForm((f) => ({ ...f, delivery_date: undefined }));
    }
  }, [form.status]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'units_shipped' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    const validation = validateOrderInput(form, plants, dcs);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;
    setSubmitting(true);
    try {
      const created = await createOrder(form);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);
      setForm({
        plant_id: plants.length ? plants[0].id : 0,
        distribution_center_id: dcs.length ? dcs[0].id : 0,
        units_shipped: 1,
        order_date: new Date().toISOString().slice(0, 10),
        status: 'pending',
        delivery_date: undefined,
      });
      setErrors({});
      onCreated(created);
    } catch (err: any) {
      if (err?.response?.data?.detail) {
        if (Array.isArray(err.response.data.detail)) {
          setApiError(err.response.data.detail.map((d: any) => d.msg || d.detail).join(' '));
        } else {
          setApiError(err.response.data.detail);
        }
      } else {
        setApiError('Error al crear la orden.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="bg-white rounded shadow p-4 mb-6 max-w-2xl mx-auto" onSubmit={handleSubmit} noValidate>
      <h2 className="text-lg font-semibold mb-4">Crear nueva orden</h2>
      {apiError && <ErrorBanner message={apiError} />}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Planta</label>
          <select
            name="plant_id"
            value={form.plant_id}
            onChange={handleChange}
            className={`w-full border rounded px-2 py-1 ${errors.plant_id ? 'border-red-500' : 'border-gray-300'}`}
            required
          >
            {plants.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          {errors.plant_id && <p className="text-xs text-red-600 mt-1">{errors.plant_id}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Centro de Distribución</label>
          <select
            name="distribution_center_id"
            value={form.distribution_center_id}
            onChange={handleChange}
            className={`w-full border rounded px-2 py-1 ${errors.distribution_center_id ? 'border-red-500' : 'border-gray-300'}`}
            required
          >
            {dcs.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          {errors.distribution_center_id && <p className="text-xs text-red-600 mt-1">{errors.distribution_center_id}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Unidades</label>
          <input
            type="number"
            name="units_shipped"
            min={1}
            value={form.units_shipped}
            onChange={handleChange}
            className={`w-full border rounded px-2 py-1 ${errors.units_shipped ? 'border-red-500' : 'border-gray-300'}`}
            required
          />
          {errors.units_shipped && <p className="text-xs text-red-600 mt-1">{errors.units_shipped}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Orden</label>
          <input
            type="date"
            name="order_date"
            value={form.order_date}
            onChange={handleChange}
            className={`w-full border rounded px-2 py-1 ${errors.order_date ? 'border-red-500' : 'border-gray-300'}`}
            required
            max={new Date().toISOString().slice(0, 10)}
          />
          {errors.order_date && <p className="text-xs text-red-600 mt-1">{errors.order_date}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className={`w-full border rounded px-2 py-1 ${errors.status ? 'border-red-500' : 'border-gray-300'}`}
            required
          >
            <option value="pending">Pendiente</option>
            <option value="in_transit">En tránsito</option>
            <option value="delivered">Entregada</option>
          </select>
          {errors.status && <p className="text-xs text-red-600 mt-1">{errors.status}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Entrega</label>
          <input
            type="date"
            name="delivery_date"
            value={form.delivery_date || ''}
            onChange={handleChange}
            className={`w-full border rounded px-2 py-1 ${errors.delivery_date ? 'border-red-500' : 'border-gray-300'}`}
            disabled={form.status !== 'delivered'}
            min={form.order_date}
          />
          {errors.delivery_date && <p className="text-xs text-red-600 mt-1">{errors.delivery_date}</p>}
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          disabled={submitting}
        >
          {submitting ? 'Guardando...' : 'Crear Orden'}
        </button>
      </div>
      <Toast show={showToast} message="Orden creada exitosamente" type="success" />
    </form>
  );
}

const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [dcs, setDcs] = useState<DistributionCenter[]>([]);
  const [refreshFlag, setRefreshFlag] = useState(0);

  // Fetch plants and DCs on mount
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([getPlants(), getDistributionCenters()])
      .then(([plantsData, dcsData]) => {
        if (mounted) {
          setPlants(plantsData);
          setDcs(dcsData);
        }
      })
      .catch(() => {
        if (mounted) setError('Error cargando plantas o centros de distribución.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Fetch orders when page or refreshFlag changes
  const fetchOrders = useCallback(() => {
    setLoading(true);
    setError(null);
    getOrders({ page, per_page: PER_PAGE })
      .then((resp: PaginatedResponse<Order>) => {
        setOrders(resp.items);
        setTotalPages(resp.total_pages);
      })
      .catch((err) => {
        setError('Error cargando órdenes.');
      })
      .finally(() => setLoading(false));
  }, [page, refreshFlag]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handlePageChange = (p: number) => {
    if (p >= 1 && p <= totalPages) setPage(p);
  };

  const handleOrderCreated = () => {
    // Refresh orders, go to first page
    setPage(1);
    setRefreshFlag((f) => f + 1);
  };

  return (
    <div className="max-w-6xl mx-auto px-2 sm:px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Órdenes de Distribución</h1>
      <OrderForm plants={plants} dcs={dcs} onCreated={handleOrderCreated} />
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Listado de Órdenes</h2>
        <span className="text-sm text-gray-500">Página {page} de {totalPages}</span>
      </div>
      <OrdersTable orders={orders} loading={loading} error={error} />
      <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
    </div>
  );
};

export default OrdersPage;
