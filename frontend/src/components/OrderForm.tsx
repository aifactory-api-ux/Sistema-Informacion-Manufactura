import React, { useEffect, useState, FormEvent } from 'react';
import { OrderCreate, OrderStatus, Plant, DistributionCenter } from 'shared/types';
import { getPlants } from '../services/plantService';
import { getDistributionCenters } from '../services/api';
import { createOrder } from '../services/orderService';
import LoadingSpinner from './LoadingSpinner';
import Toast from './Toast';

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'in_transit', label: 'En tránsito' },
  { value: 'delivered', label: 'Entregada' },
];

interface OrderFormProps {
  onSuccess?: () => void;
}

interface FormState {
  plant_id: string;
  distribution_center_id: string;
  units_shipped: string;
  order_date: string;
  status: OrderStatus;
  delivery_date: string;
}

interface FormErrors {
  plant_id?: string;
  distribution_center_id?: string;
  units_shipped?: string;
  order_date?: string;
  status?: string;
  delivery_date?: string;
  general?: string;
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

const initialState: FormState = {
  plant_id: '',
  distribution_center_id: '',
  units_shipped: '',
  order_date: todayISO(),
  status: 'pending',
  delivery_date: '',
};

const OrderForm: React.FC<OrderFormProps> = ({ onSuccess }) => {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [dcs, setDcs] = useState<DistributionCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<FormState>({ ...initialState });
  const [errors, setErrors] = useState<FormErrors>({});
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([getPlants(), getDistributionCenters()])
      .then(([plantsRes, dcsRes]) => {
        if (mounted) {
          setPlants(plantsRes);
          setDcs(dcsRes);
        }
      })
      .catch(() => {
        setToast({ type: 'error', message: 'Error cargando datos de plantas o centros de distribución.' });
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Reset delivery_date if status changes
  useEffect(() => {
    if (form.status !== 'delivered' && form.delivery_date) {
      setForm((f) => ({ ...f, delivery_date: '' }));
    }
  }, [form.status]);

  const validate = (state: FormState): FormErrors => {
    const errs: FormErrors = {};
    if (!state.plant_id) errs.plant_id = 'Seleccione una planta.';
    if (!state.distribution_center_id) errs.distribution_center_id = 'Seleccione un centro de distribución.';
    if (!state.units_shipped) errs.units_shipped = 'Ingrese unidades enviadas.';
    else if (!/^\d+$/.test(state.units_shipped) || parseInt(state.units_shipped, 10) <= 0) errs.units_shipped = 'Debe ser un número positivo.';
    if (!state.order_date) errs.order_date = 'Ingrese la fecha de orden.';
    else {
      const od = new Date(state.order_date);
      const now = new Date(todayISO());
      if (isNaN(od.getTime())) errs.order_date = 'Fecha inválida.';
      else if (od > now) errs.order_date = 'No puede ser una fecha futura.';
    }
    if (!state.status) errs.status = 'Seleccione un estado.';
    if (state.status === 'delivered') {
      if (!state.delivery_date) errs.delivery_date = 'Ingrese la fecha de entrega.';
      else {
        const od = new Date(state.order_date);
        const dd = new Date(state.delivery_date);
        if (isNaN(dd.getTime())) errs.delivery_date = 'Fecha inválida.';
        else if (dd < od) errs.delivery_date = 'No puede ser anterior a la fecha de orden.';
      }
    } else {
      if (state.delivery_date) errs.delivery_date = 'Solo se permite si el estado es "Entregada".';
    }
    return errs;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    const validation = validate(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setSubmitting(true);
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
      setForm({ ...initialState });
      if (onSuccess) onSuccess();
    } catch (err: any) {
      let msg = 'Error al crear la orden.';
      if (err?.response?.data?.detail) {
        if (typeof err.response.data.detail === 'string') {
          msg = err.response.data.detail;
        } else if (Array.isArray(err.response.data.detail)) {
          msg = err.response.data.detail.map((d: any) => d.msg || d.detail || d).join(' ');
        }
      }
      setToast({ type: 'error', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Cargando formulario..." />;

  return (
    <form className="bg-white rounded shadow p-6 max-w-xl mx-auto" onSubmit={handleSubmit} noValidate>
      <h2 className="text-lg font-semibold mb-4">Crear nueva orden</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="plant_id" className="block text-sm font-medium mb-1">Planta</label>
          <select
            id="plant_id"
            name="plant_id"
            value={form.plant_id}
            onChange={handleChange}
            className={`w-full border rounded px-3 py-2 ${errors.plant_id ? 'border-red-500' : 'border-gray-300'}`}
            required
          >
            <option value="">Seleccione...</option>
            {plants.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.location})</option>
            ))}
          </select>
          {errors.plant_id && <span className="text-xs text-red-600">{errors.plant_id}</span>}
        </div>
        <div>
          <label htmlFor="distribution_center_id" className="block text-sm font-medium mb-1">Centro de distribución</label>
          <select
            id="distribution_center_id"
            name="distribution_center_id"
            value={form.distribution_center_id}
            onChange={handleChange}
            className={`w-full border rounded px-3 py-2 ${errors.distribution_center_id ? 'border-red-500' : 'border-gray-300'}`}
            required
          >
            <option value="">Seleccione...</option>
            {dcs.map((dc) => (
              <option key={dc.id} value={dc.id}>{dc.name} ({dc.region})</option>
            ))}
          </select>
          {errors.distribution_center_id && <span className="text-xs text-red-600">{errors.distribution_center_id}</span>}
        </div>
        <div>
          <label htmlFor="units_shipped" className="block text-sm font-medium mb-1">Unidades enviadas</label>
          <input
            type="number"
            id="units_shipped"
            name="units_shipped"
            min="1"
            value={form.units_shipped}
            onChange={handleChange}
            className={`w-full border rounded px-3 py-2 ${errors.units_shipped ? 'border-red-500' : 'border-gray-300'}`}
            required
          />
          {errors.units_shipped && <span className="text-xs text-red-600">{errors.units_shipped}</span>}
        </div>
        <div>
          <label htmlFor="order_date" className="block text-sm font-medium mb-1">Fecha de orden</label>
          <input
            type="date"
            id="order_date"
            name="order_date"
            value={form.order_date}
            max={todayISO()}
            onChange={handleChange}
            className={`w-full border rounded px-3 py-2 ${errors.order_date ? 'border-red-500' : 'border-gray-300'}`}
            required
          />
          {errors.order_date && <span className="text-xs text-red-600">{errors.order_date}</span>}
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium mb-1">Estado</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
            className={`w-full border rounded px-3 py-2 ${errors.status ? 'border-red-500' : 'border-gray-300'}`}
            required
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          {errors.status && <span className="text-xs text-red-600">{errors.status}</span>}
        </div>
        <div>
          <label htmlFor="delivery_date" className="block text-sm font-medium mb-1">Fecha de entrega</label>
          <input
            type="date"
            id="delivery_date"
            name="delivery_date"
            value={form.delivery_date}
            onChange={handleChange}
            className={`w-full border rounded px-3 py-2 ${errors.delivery_date ? 'border-red-500' : 'border-gray-300'}`}
            disabled={form.status !== 'delivered'}
            required={form.status === 'delivered'}
            min={form.order_date || undefined}
          />
          {errors.delivery_date && <span className="text-xs text-red-600">{errors.delivery_date}</span>}
        </div>
      </div>
      {errors.general && <div className="text-red-600 text-sm mt-2">{errors.general}</div>}
      <div className="mt-6 flex items-center gap-4">
        <button
          type="submit"
          className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700 disabled:opacity-60"
          disabled={submitting}
        >
          {submitting ? 'Creando...' : 'Crear orden'}
        </button>
        <button
          type="button"
          className="text-gray-600 underline text-sm"
          onClick={() => setForm({ ...initialState })}
          disabled={submitting}
        >
          Limpiar
        </button>
      </div>
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </form>
  );
};

export default OrderForm;
