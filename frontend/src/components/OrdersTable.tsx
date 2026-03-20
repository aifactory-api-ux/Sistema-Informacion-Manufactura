import React, { useEffect, useState, useCallback, FormEvent } from 'react';
import { Order, OrderStatus, Plant, DistributionCenter, OrderCreate, PaginatedResponse } from 'shared/types';
import { getOrders, createOrder } from '../services/orderService';
import { getPlants } from '../services/plantService';
import { getDistributionCenters } from '../services/api';
import LoadingSpinner from './LoadingSpinner';
import ErrorBanner from './ErrorBanner';
import Toast from './Toast';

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
              className={`px-3 py-1 border border-gray-300 bg-white hover:bg-gray-100 ${p === page ? 'font-bold bg-gray-200' : ''}`}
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

interface OrderFormState {
  plant_id: string;
  distribution_center_id: string;
  units_shipped: string;
  order_date: string;
  status: OrderStatus;
  delivery_date: string;
}

const initialFormState: OrderFormState = {
  plant_id: '',
  distribution_center_id: '',
  units_shipped: '',
  order_date: '',
  status: 'pending',
  delivery_date: '',
};

function validateOrderForm(
  form: OrderFormState
): { [key: string]: string } {
  const errors: { [key: string]: string } = {};
  if (!form.plant_id) errors.plant_id = 'Seleccione una planta.';
  if (!form.distribution_center_id) errors.distribution_center_id = 'Seleccione un centro de distribución.';
  if (!form.units_shipped) errors.units_shipped = 'Ingrese unidades enviadas.';
  else if (!/^[1-9]\d*$/.test(form.units_shipped)) errors.units_shipped = 'Debe ser un número entero positivo.';
  if (!form.order_date) errors.order_date = 'Ingrese la fecha de orden.';
  else {
    const today = new Date();
    const orderDate = new Date(form.order_date);
    if (orderDate > today) errors.order_date = 'La fecha de orden no puede ser futura.';
  }
  if (form.status === 'delivered') {
    if (!form.delivery_date) errors.delivery_date = 'Ingrese la fecha de entrega.';
    else {
      const orderDate = new Date(form.order_date);
      const deliveryDate = new Date(form.delivery_date);
      if (deliveryDate < orderDate) errors.delivery_date = 'La fecha de entrega no puede ser anterior a la de orden.';
    }
  } else {
    if (form.delivery_date) errors.delivery_date = 'Solo se permite fecha de entrega si el estado es "Entregada".';
  }
  return errors;
}

const OrdersTable: React.FC = () => {
  // Table state
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');

  // Form state
  const [form, setForm] = useState<OrderFormState>(initialFormState);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [dcs, setDcs] = useState<DistributionCenter[]>([]);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchOrders = useCallback(async (pageNum = 1, status: OrderStatus | '' = '') => {
    setLoading(true);
    setError(null);
    try {
      const resp: PaginatedResponse<Order> = await getOrders({
        page: pageNum,
        per_page: PER_PAGE,
        status: status || undefined,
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
  }, []);

  useEffect(() => {
    fetchOrders(1, statusFilter);
  }, [statusFilter, fetchOrders]);

  useEffect(() => {
    let mounted = true;
    Promise.all([getPlants(), getDistributionCenters()])
      .then(([plantsRes, dcsRes]) => {
        if (mounted) {
          setPlants(plantsRes);
          setDcs(dcsRes);
        }
      })
      .catch(() => {
        setToast({ type: 'error', message: 'Error cargando datos de plantas o centros de distribución.' });
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handlePageChange = (p: number) => {
    fetchOrders(p, statusFilter);
  };

  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value as OrderStatus | '');
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormErrors({});
    const validation = validateOrderForm(form);
    if (Object.keys(validation).length > 0) {
      setFormErrors(validation);
      return;
    }
    setFormSubmitting(true);
    const payload: OrderCreate = {
      plant_id: parseInt(form.plant_id, 10),
      distribution_center_id: parseInt(form.distribution_center_id, 10),
      units_shipped: parseInt(form.units_shipped, 10),
      order_date: form.order_date,
      status: form.status,
      ...(form.status === 'delivered' ? { delivery_date: form.delivery_date } : {}),
    };
    try {
      await createOrder(payload);
      setToast({ type: 'success', message: 'Orden creada exitosamente.' });
      setForm({ ...initialFormState });
      fetchOrders(1, statusFilter);
    } catch (err: any) {
      setToast({ type: 'error', message: err?.response?.data?.detail || err?.message || 'Error al crear orden.' });
    } finally {
      setFormSubmitting(false);
    }
  };

  // Reset delivery_date if status changes
  useEffect(() => {
    if (form.status !== 'delivered' && form.delivery_date) {
      setForm((f) => ({ ...f, delivery_date: '' }));
    }
  }, [form.status]);

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold">Órdenes</h1>
        <div>
          <label className="mr-2 font-medium text-sm">Filtrar por estado:</label>
          <select
            value={statusFilter}
            onChange={handleStatusFilterChange}
            className="border rounded px-2 py-1 text-sm"
          >
            <option value="">Todos</option>
            <option value="pending">Pendiente</option>
            <option value="in_transit">En tránsito</option>
            <option value="delivered">Entregada</option>
          </select>
        </div>
      </div>
      <div className="mb-8">
        <form onSubmit={handleFormSubmit} className="bg-gray-50 border rounded p-4 flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold mb-1">Planta</label>
            <select
              name="plant_id"
              value={form.plant_id}
              onChange={handleFormChange}
              className="border rounded px-2 py-1 text-sm"
              required
            >
              <option value="">Seleccione</option>
              {plants.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            {formErrors.plant_id && <div className="text-xs text-red-600">{formErrors.plant_id}</div>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Centro de Distribución</label>
            <select
              name="distribution_center_id"
              value={form.distribution_center_id}
              onChange={handleFormChange}
              className="border rounded px-2 py-1 text-sm"
              required
            >
              <option value="">Seleccione</option>
              {dcs.map((dc) => (
                <option key={dc.id} value={dc.id}>{dc.name}</option>
              ))}
            </select>
            {formErrors.distribution_center_id && <div className="text-xs text-red-600">{formErrors.distribution_center_id}</div>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Unidades</label>
            <input
              type="number"
              name="units_shipped"
              value={form.units_shipped}
              onChange={handleFormChange}
              className="border rounded px-2 py-1 text-sm w-24"
              min={1}
              required
            />
            {formErrors.units_shipped && <div className="text-xs text-red-600">{formErrors.units_shipped}</div>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Fecha Orden</label>
            <input
              type="date"
              name="order_date"
              value={form.order_date}
              onChange={handleFormChange}
              className="border rounded px-2 py-1 text-sm"
              required
            />
            {formErrors.order_date && <div className="text-xs text-red-600">{formErrors.order_date}</div>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Estado</label>
            <select
              name="status"
              value={form.status}
              onChange={handleFormChange}
              className="border rounded px-2 py-1 text-sm"
              required
            >
              <option value="pending">Pendiente</option>
              <option value="in_transit">En tránsito</option>
              <option value="delivered">Entregada</option>
            </select>
            {formErrors.status && <div className="text-xs text-red-600">{formErrors.status}</div>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Fecha Entrega</label>
            <input
              type="date"
              name="delivery_date"
              value={form.delivery_date}
              onChange={handleFormChange}
              className="border rounded px-2 py-1 text-sm"
              disabled={form.status !== 'delivered'}
            />
            {formErrors.delivery_date && <div className="text-xs text-red-600">{formErrors.delivery_date}</div>}
          </div>
          <div>
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded font-semibold disabled:opacity-50"
              disabled={formSubmitting}
            >
              {formSubmitting ? 'Creando...' : 'Crear Orden'}
            </button>
          </div>
        </form>
        {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
      </div>
      <div className="overflow-x-auto">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <ErrorBanner message={error} />
        ) : !orders.length ? (
          <div className="text-center text-gray-500 py-8">No hay órdenes registradas.</div>
        ) : (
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
        )}
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
    </div>
  );
};

export default OrdersTable;
