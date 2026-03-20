// Plant interfaces
export interface Plant {
    id: number;
    name: string;
    location: string;
}

export interface PlantCreate {
    name: string;
    location: string;
}

// DistributionCenter interfaces
export interface DistributionCenter {
    id: number;
    name: string;
    region: string;
}

export interface DistributionCenterCreate {
    name: string;
    region: string;
}

// Order interfaces
export type OrderStatus = 'pending' | 'in_transit' | 'delivered';

export interface Order {
    id: number;
    plant_id: number;
    distribution_center_id: number;
    units_shipped: number;
    order_date: string; // ISO date string
    status: OrderStatus;
    delivery_date: string | null;
    plant: Plant;
    distribution_center: DistributionCenter;
}

export interface OrderCreate {
    plant_id: number;
    distribution_center_id: number;
    units_shipped: number;
    order_date: string;
    status: OrderStatus;
    delivery_date?: string | null;
}

// KPI interface
export interface KPI {
    total_units: number;
    orders_delivered: number;
    fulfillment_rate: number;
    avg_delivery_time_days: number;
}

// Chart data interfaces
export interface MonthlyUnitsData {
    month: string;
    units: number;
}

export interface PlantVolumeData {
    plant_name: string;
    total_units: number;
}

// Pagination interface
type PaginatedResponse<T> = {
    items: T[];
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
};

export type { PaginatedResponse };
