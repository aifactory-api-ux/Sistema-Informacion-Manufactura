import { OrderStatus } from 'shared/types';

export interface OrderFormValues {
  plant_id: string;
  distribution_center_id: string;
  units_shipped: string;
  order_date: string;
  status: OrderStatus;
  delivery_date: string;
}

export interface OrderFormErrors {
  plant_id?: string;
  distribution_center_id?: string;
  units_shipped?: string;
  order_date?: string;
  status?: string;
  delivery_date?: string;
  general?: string;
}

function isValidDate(str: string): boolean {
  if (!str) return false;
  const d = new Date(str);
  return !isNaN(d.getTime());
}

export function validateOrderForm(values: OrderFormValues): OrderFormErrors {
  const errors: OrderFormErrors = {};
  // Plant
  if (!values.plant_id) {
    errors.plant_id = 'Seleccione una planta.';
  }
  // Distribution Center
  if (!values.distribution_center_id) {
    errors.distribution_center_id = 'Seleccione un centro de distribución.';
  }
  // Units shipped
  if (!values.units_shipped) {
    errors.units_shipped = 'Ingrese la cantidad de unidades.';
  } else if (!/^\d+$/.test(values.units_shipped)) {
    errors.units_shipped = 'Solo números enteros positivos.';
  } else if (parseInt(values.units_shipped, 10) <= 0) {
    errors.units_shipped = 'Debe ser mayor que cero.';
  }
  // Order date
  if (!values.order_date) {
    errors.order_date = 'Ingrese la fecha de la orden.';
  } else if (!isValidDate(values.order_date)) {
    errors.order_date = 'Fecha inválida.';
  } else {
    const orderDate = new Date(values.order_date);
    const today = new Date();
    today.setHours(0,0,0,0);
    if (orderDate > today) {
      errors.order_date = 'La fecha de la orden no puede ser en el futuro.';
    }
  }
  // Status
  if (!values.status) {
    errors.status = 'Seleccione un estado.';
  } else if (!['pending', 'in_transit', 'delivered'].includes(values.status)) {
    errors.status = 'Estado inválido.';
  }
  // Delivery date
  if (values.status === 'delivered') {
    if (!values.delivery_date) {
      errors.delivery_date = 'Ingrese la fecha de entrega.';
    } else if (!isValidDate(values.delivery_date)) {
      errors.delivery_date = 'Fecha de entrega inválida.';
    } else if (values.order_date && isValidDate(values.order_date)) {
      const orderDate = new Date(values.order_date);
      const deliveryDate = new Date(values.delivery_date);
      if (deliveryDate < orderDate) {
        errors.delivery_date = 'La fecha de entrega no puede ser anterior a la fecha de la orden.';
      }
    }
  } else {
    if (values.delivery_date) {
      errors.delivery_date = 'Solo debe ingresar fecha de entrega si el estado es "Entregada".';
    }
  }
  return errors;
}
