export type UserRole = 'admin' | 'manager' | 'operator' | 'viewer';
export type MovementType = 'in' | 'out' | 'transfer' | 'adjustment';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  active: boolean;
  lastLogin?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  barcode?: string;
  category?: string;
  unit?: string;
  cost: number;
  salePrice: number;
  minStock: number;
  maxStock?: number;
  active: boolean;
  stockLevels?: StockLevel[];
  totalStock?: number;
}

export interface Warehouse {
  id: string;
  code: string;
  name: string;
  address?: string;
  city?: string;
  active: boolean;
  stockLevels?: StockLevel[];
}

export interface StockLevel {
  id: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  reservedQuantity: number;
  product?: Product;
  warehouse?: Warehouse;
}

export interface StockMovement {
  id: string;
  type: MovementType;
  productId: string;
  warehouseId: string;
  targetWarehouseId?: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  unitCost: number;
  reference?: string;
  notes?: string;
  createdAt: string;
  product?: Product;
  warehouse?: Warehouse;
  targetWarehouse?: Warehouse;
  user?: User;
  lot?: Lot;
}

export interface Lot {
  id: string;
  lotNumber: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  expiryDate?: string;
  manufactureDate?: string;
  product?: Product;
  warehouse?: Warehouse;
}

export interface Alert {
  id: string;
  type: string;
  message: string;
  quantity?: number;
  minStock?: number;
  read: boolean;
  active: boolean;
  createdAt: string;
  product?: Product;
  warehouse?: Warehouse;
}

export interface KardexEntry {
  id: string;
  type: MovementType;
  entrada: number;
  salida: number;
  saldo: number;
  unitCost: number;
  totalValue: number;
  reference?: string;
  createdAt: string;
  warehouse?: Warehouse;
}

export interface DashboardStats {
  totalProducts: number;
  totalWarehouses: number;
  inventoryValue: number;
  lowStockCount: number;
  activeAlerts: number;
  todayMovements: number;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}
