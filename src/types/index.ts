export type UserRole = 'admin' | 'manager' | 'staff';
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type StockMovementType = 'purchase' | 'sale' | 'transfer_in' | 'transfer_out' | 'adjustment' | 'return' | 'reservation' | 'reservation_release';
export type TransferStatus = 'pending' | 'in_transit' | 'completed' | 'cancelled';
export type AuditAction = 'create' | 'update' | 'delete' | 'transfer' | 'export' | 'role_change' | 'login' | 'logout';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  address: string | null;
  city: string | null;
  country: string;
  manager_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  manager?: Profile;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parent_id: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  parent?: Category;
  children?: Category[];
}

export interface Supplier {
  id: string;
  name: string;
  code: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string;
  contact_person: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  short_description: string | null;
  category_id: string | null;
  supplier_id: string | null;
  brand: string | null;
  unit: string;
  cost_price: number;
  selling_price: number;
  min_price: number | null;
  tax_rate: number;
  weight: number | null;
  dimensions: Record<string, number> | null;
  images: string[];
  barcode: string | null;
  tags: string[] | null;
  is_active: boolean;
  is_service: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  category?: Category;
  supplier?: Supplier;
  variants?: ProductVariant[];
  stock?: StockEntry[];
  minimum_stock?: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  name: string;
  attributes: Record<string, string>;
  cost_price: number | null;
  selling_price: number | null;
  barcode: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  product?: Product;
}

export interface StockEntry {
  id: string;
  warehouse_id: string;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  reserved_quantity: number;
  min_stock_level: number;
  max_stock_level: number | null;
  reorder_point: number;
  location_in_warehouse: string | null;
  updated_at: string;
  warehouse?: Warehouse;
  product?: Product;
  variant?: ProductVariant;
}

export interface StockMovement {
  id: string;
  warehouse_id: string;
  product_id: string;
  variant_id: string | null;
  movement_type: StockMovementType;
  quantity: number;
  quantity_before: number;
  quantity_after: number;
  reference_type: string | null;
  reference_id: string | null;
  notes: string | null;
  performed_by: string | null;
  created_at: string;
  warehouse?: Warehouse;
  product?: Product;
  performed_by_profile?: Profile;
}

export interface WarehouseTransfer {
  id: string;
  from_warehouse_id: string;
  to_warehouse_id: string;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  status: TransferStatus;
  notes: string | null;
  initiated_by: string | null;
  completed_by: string | null;
  initiated_at: string;
  completed_at: string | null;
  from_warehouse?: Warehouse;
  to_warehouse?: Warehouse;
  product?: Product;
  initiated_by_profile?: Profile;
}

export interface Customer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  warehouse_id: string;
  status: OrderStatus;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  notes: string | null;
  shipping_address: Record<string, string> | null;
  metadata: Record<string, unknown>;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  warehouse?: Warehouse;
  items?: OrderItem[];
  created_by_profile?: Profile;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  unit_price: number;
  discount_percent: number;
  total_price: number;
  created_at: string;
  product?: Product;
  variant?: ProductVariant;
}

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: AuditAction;
  table_name: string | null;
  record_id: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  user?: Profile;
}

// API Response types
export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  error: string;
  code?: string;
  details?: unknown;
}

// Dashboard analytics types
export interface DashboardStats {
  totalProducts: number;
  totalStock: number;
  totalStockValue: number;
  lowStockCount: number;
  totalOrders: number;
  pendingOrders: number;
  revenueThisMonth: number;
  revenuePrevMonth: number;
  fulfillmentRate: number;
}

export interface StockSummary {
  product_id: string;
  product_name: string;
  sku: string;
  total_quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  warehouse_breakdown: { warehouse_id: string; warehouse_name: string; quantity: number }[];
}

// Export filter types
export type ExportFilter = 'all' | 'in_stock' | 'out_of_stock';

export interface ExportOptions {
  filter: ExportFilter;
  warehouse_id?: string;
  category_id?: string;
  format: 'xlsx' | 'xml';
}
