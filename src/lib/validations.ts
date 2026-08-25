import { z } from 'zod';

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email('Неверный формат email'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
});

export const registerSchema = z.object({
  email: z.string().email('Неверный формат email'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
  full_name: z.string().min(2, 'Имя должно содержать минимум 2 символа'),
  phone: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Неверный формат email'),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Пароли не совпадают',
  path: ['confirmPassword'],
});

// Profile schema
export const profileUpdateSchema = z.object({
  full_name: z.string().min(2, 'Имя должно содержать минимум 2 символа'),
  phone: z.string().optional(),
  avatar_url: z.string().url().optional().or(z.literal('')),
});

// Warehouse schema
export const warehouseSchema = z.object({
  name: z.string().min(2, 'Название должно содержать минимум 2 символа'),
  code: z.string().min(2, 'Код должен содержать минимум 2 символа'),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().default('RU'),
  manager_id: z.string().uuid().optional().nullable(),
  is_active: z.boolean().default(true),
});

// Category schema
export const categorySchema = z.object({
  name: z.string().min(2, 'Название должно содержать минимум 2 символа'),
  slug: z.string().min(2, 'Slug должен содержать минимум 2 символа').regex(/^[a-z0-9-]+$/, 'Slug может содержать только латинские буквы, цифры и дефисы'),
  description: z.string().optional(),
  parent_id: z.string().uuid().optional().nullable(),
  image_url: z.string().url().optional().or(z.literal('')).nullable(),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

// Supplier schema
export const supplierSchema = z.object({
  name: z.string().min(2, 'Название должно содержать минимум 2 символа'),
  code: z.string().optional().nullable(),
  email: z.string().email('Неверный формат email').optional().or(z.literal('')).nullable(),
  phone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  country: z.string().default('RU'),
  contact_person: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
});

// Product schema
export const productSchema = z.object({
  sku: z.string().min(2, 'SKU должен содержать минимум 2 символа'),
  name: z.string().min(2, 'Название должно содержать минимум 2 символа'),
  description: z.string().optional().nullable(),
  short_description: z.string().optional().nullable(),
  category_id: z.string().uuid().optional().nullable(),
  supplier_id: z.string().uuid().optional().nullable(),
  brand: z.string().optional().nullable(),
  unit: z.string().default('шт'),
  cost_price: z.number().min(0, 'Цена не может быть отрицательной'),
  selling_price: z.number().min(0, 'Цена не может быть отрицательной'),
  min_price: z.number().min(0).optional().nullable(),
  tax_rate: z.number().min(0).max(100).default(20),
  weight: z.number().min(0).optional().nullable(),
  dimensions: z.record(z.string(), z.number()).optional().nullable(),
  images: z.array(z.string().url()).default([]),
  barcode: z.string().optional().nullable(),
  tags: z.array(z.string()).optional().nullable(),
  is_active: z.boolean().default(true),
  is_service: z.boolean().default(false),
});

// Product variant schema
export const productVariantSchema = z.object({
  product_id: z.string().uuid(),
  sku: z.string().min(2, 'SKU должен содержать минимум 2 символа'),
  name: z.string().min(2, 'Название должно содержать минимум 2 символа'),
  attributes: z.record(z.string(), z.string()).default({}),
  cost_price: z.number().min(0).optional().nullable(),
  selling_price: z.number().min(0).optional().nullable(),
  barcode: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
});

// Stock update schema
export const stockUpdateSchema = z.object({
  warehouse_id: z.string().uuid(),
  product_id: z.string().uuid(),
  variant_id: z.string().uuid().optional().nullable(),
  quantity: z.number().int().min(0),
  min_stock_level: z.number().int().min(0).default(0),
  max_stock_level: z.number().int().min(0).optional().nullable(),
  reorder_point: z.number().int().min(0).default(0),
  location_in_warehouse: z.string().optional().nullable(),
});

// Stock adjustment schema
export const stockAdjustmentSchema = z.object({
  warehouse_id: z.string().uuid(),
  product_id: z.string().uuid(),
  variant_id: z.string().uuid().optional().nullable(),
  quantity_change: z.number().int(),
  notes: z.string().optional(),
});

// Warehouse transfer schema
export const warehouseTransferSchema = z.object({
  from_warehouse_id: z.string().uuid(),
  to_warehouse_id: z.string().uuid(),
  product_id: z.string().uuid(),
  variant_id: z.string().uuid().optional().nullable(),
  quantity: z.number().int().min(1, 'Количество должно быть положительным'),
  notes: z.string().optional(),
}).refine(data => data.from_warehouse_id !== data.to_warehouse_id, {
  message: 'Склады отправки и назначения должны различаться',
  path: ['to_warehouse_id'],
});

// Customer schema
export const customerSchema = z.object({
  name: z.string().min(2, 'Название должно содержать минимум 2 символа'),
  email: z.string().email('Неверный формат email').optional().or(z.literal('')).nullable(),
  phone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  country: z.string().default('RU'),
  notes: z.string().optional().nullable(),
});

// Order item schema
export const orderItemSchema = z.object({
  product_id: z.string().uuid(),
  variant_id: z.string().uuid().optional().nullable(),
  quantity: z.number().int().min(1, 'Количество должно быть положительным'),
  unit_price: z.number().min(0),
  discount_percent: z.number().min(0).max(100).default(0),
});

// Order schema
export const orderSchema = z.object({
  customer_id: z.string().uuid().optional().nullable(),
  warehouse_id: z.string().uuid(),
  status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']).default('pending'),
  discount_amount: z.number().min(0).default(0),
  notes: z.string().optional().nullable(),
  shipping_address: z.record(z.string(), z.string()).optional().nullable(),
  items: z.array(orderItemSchema).min(1, 'Заказ должен содержать хотя бы один товар'),
});

// User role update schema
export const userRoleUpdateSchema = z.object({
  role: z.enum(['admin', 'manager', 'staff']),
});

// Export options schema
export const exportOptionsSchema = z.object({
  filter: z.enum(['all', 'in_stock', 'out_of_stock']).default('all'),
  warehouse_id: z.string().uuid().optional(),
  category_id: z.string().uuid().optional(),
  format: z.enum(['xlsx', 'xml']),
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
});

// Query schema
export const querySchema = z.object({
  search: z.string().optional(),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).optional().default('asc'),
}).merge(paginationSchema);
