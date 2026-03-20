import React from 'react';
import { OrderStatus } from 'shared/types';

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

interface StatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  return (
    <span
      className={`inline-block px-2 py-1 rounded border text-xs font-semibold ${STATUS_COLORS[status]} ${className}`}
      data-testid={`status-badge-${status}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
};

export default StatusBadge;
