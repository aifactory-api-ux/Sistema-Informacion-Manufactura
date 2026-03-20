import { useState, useEffect } from 'react';
import { OrderCreate, OrderStatus, Plant, DistributionCenter } from 'shared/types';
import { getPlants } from '../services/plantService';
import { getDistributionCenters } from '../services/api';
import { createOrder } from '../services/orderService';

export interface FormState {
  plant_id: string;
  distribution_center_id: string;
  units_shipped: string;
  order_date: string;
  status: OrderStatus;
  delivery_date: string;
}

export interface FormErrors {
  plant_id?: string;
  distribution_center_id?: string;
  units_shipped?: string;
  order_date?: string;
  status?: string;
  delivery_date?: string;
  general?: string;
}

export interface UseOrderFormResult {
  form: FormState;
  setForm: (f: FormState) => void;
  errors: FormErrors;
  setErrors: (e: FormErrors) => void;
  loading: boolean;
  submitting: boolean;
  plants: Plant[];
  dcs: DistributionCenter[];
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  resetForm: () => void;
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

export function useOrderForm(onSuccess?: () => void): UseOrderFormResult {
  const [form, setForm] = useState<FormState>({ ...initialState });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [dcs, setDcs] = useState<DistributionCenter[]>([]);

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
        if (mounted) {
          setErrors((prev) => ({ ...prev, general: 'Error cargando datos maestros.' }));
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const validate = (f: FormState): FormErrors => {
    const errs: FormErrors = {};
    if (!f.plant_id) errs.plant_id = 'Seleccione una planta.';
    if (!f.distribution_center_id) errs.distribution_center_id = 'Seleccione un centro de distribución.';
    if (!f.units_shipped) errs.units_shipped = 'Ingrese unidades enviadas.';
    else if (!/^\d+$/.test(f.units_shipped) || parseInt(f.units_shipped, 10) <= 0) errs.units_shipped = 'Unidades debe ser un número positivo.';
    if (!f.order_date) errs.order_date = 'Ingrese la fecha de orden.';
    else {
      const today = todayISO();
      if (f.order_date > today) errs.order_date = 'La fecha de orden no puede ser futura.';
    }
    if (!f.status) errs.status = 'Seleccione un estado.';
    if (f.status === 'delivered') {
      if (!f.delivery_date) errs.delivery_date = 'Ingrese la fecha de entrega.';
      else if (f.delivery_date < f.order_date) errs.delivery_date = 'La entrega no puede ser antes de la orden.';
    } else {
      if (f.delivery_date) errs.delivery_date = 'Solo se permite fecha de entrega si el estado es "Entregada".';
    }
    return errs;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined, general: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    const errs = validate(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    try {
      const payload: OrderCreate = {
        plant_id: parseInt(form.plant_id, 10),
        distribution_center_id: parseInt(form.distribution_center_id, 10),
        units_shipped: parseInt(form.units_shipped, 10),
        order_date: form.order_date,
        status: form.status,
      };
      if (form.status === 'delivered') {
        payload.delivery_date = form.delivery_date;
      } else {
        payload.delivery_date = null;
      }
      await createOrder(payload);
      setForm({ ...initialState });
      setErrors({});
      if (onSuccess) onSuccess();
    } catch (err: any) {
      let msg = 'Error al crear la orden.';
      if (err?.response?.data?.detail) {
        if (Array.isArray(err.response.data.detail)) {
          msg = err.response.data.detail.map((d: any) => d.msg || d.detail || d).join(' ');
        } else if (typeof err.response.data.detail === 'string') {
          msg = err.response.data.detail;
        }
      }
      setErrors({ general: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({ ...initialState });
    setErrors({});
  };

  return {
    form,
    setForm,
    errors,
    setErrors,
    loading,
    submitting,
    plants,
    dcs,
    handleChange,
    handleSubmit,
    resetForm,
  };
}
