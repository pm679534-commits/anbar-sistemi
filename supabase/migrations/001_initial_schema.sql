-- ============================================================
-- 001_initial_schema.sql
-- Multi-Warehouse Inventory Management System - Full Schema
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_role AS ENUM ('admin', 'manager', 'staff');
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded');
CREATE TYPE stock_movement_type AS ENUM ('purchase', 'sale', 'transfer_in', 'transfer_out', 'adjustment', 'return', 'reservation', 'reservation_release');
CREATE TYPE transfer_status AS ENUM ('pending', 'in_transit', 'completed', 'cancelled');
CREATE TYPE audit_action AS ENUM ('create', 'update', 'delete', 'transfer', 'export', 'role_change', 'login', 'logout');

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'staff',
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_email ON profiles(email);

-- ============================================================
-- WAREHOUSES
-- ============================================================

CREATE TABLE warehouses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  address TEXT,
  city TEXT,
  country TEXT DEFAULT 'RU',
  manager_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_warehouses_active ON warehouses(is_active);
CREATE INDEX idx_warehouses_code ON warehouses(code);

-- ============================================================
-- CATEGORIES
-- ============================================================

CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  image_url TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_parent ON categories(parent_id);

-- ============================================================
-- SUPPLIERS
-- ============================================================

CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT UNIQUE,
  email TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  country TEXT DEFAULT 'RU',
  contact_person TEXT,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_suppliers_active ON suppliers(is_active);

-- ============================================================
-- PRODUCTS
-- ============================================================

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  short_description TEXT,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  brand TEXT,
  unit TEXT NOT NULL DEFAULT 'шт',
  cost_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
  selling_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
  min_price NUMERIC(12, 2),
  tax_rate NUMERIC(5, 2) DEFAULT 20,
  weight NUMERIC(10, 3),
  dimensions JSONB,
  images JSONB DEFAULT '[]',
  barcode TEXT,
  tags TEXT[],
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_service BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_supplier ON products(supplier_id);
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_products_name_search ON products USING gin(to_tsvector('russian', name));

-- ============================================================
-- PRODUCT VARIANTS
-- ============================================================

CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  attributes JSONB DEFAULT '{}',
  cost_price NUMERIC(12, 2),
  selling_price NUMERIC(12, 2),
  barcode TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_variants_product ON product_variants(product_id);
CREATE INDEX idx_variants_sku ON product_variants(sku);

-- ============================================================
-- STOCK (per warehouse, per product/variant)
-- ============================================================

CREATE TABLE stock (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  warehouse_id UUID NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  variant_id UUID REFERENCES product_variants(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL DEFAULT 0,
  reserved_quantity INTEGER NOT NULL DEFAULT 0,
  min_stock_level INTEGER DEFAULT 0,
  max_stock_level INTEGER,
  reorder_point INTEGER DEFAULT 0,
  location_in_warehouse TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT stock_quantity_non_negative CHECK (quantity >= 0),
  CONSTRAINT stock_reserved_non_negative CHECK (reserved_quantity >= 0),
  CONSTRAINT stock_reserved_le_quantity CHECK (reserved_quantity <= quantity),
  UNIQUE(warehouse_id, product_id, variant_id)
);

CREATE INDEX idx_stock_warehouse ON stock(warehouse_id);
CREATE INDEX idx_stock_product ON stock(product_id);
CREATE INDEX idx_stock_variant ON stock(variant_id);
CREATE INDEX idx_stock_low_level ON stock(product_id) WHERE quantity <= reorder_point;

-- ============================================================
-- STOCK MOVEMENTS (immutable log)
-- ============================================================

CREATE TABLE stock_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  warehouse_id UUID NOT NULL REFERENCES warehouses(id),
  product_id UUID NOT NULL REFERENCES products(id),
  variant_id UUID REFERENCES product_variants(id),
  movement_type stock_movement_type NOT NULL,
  quantity INTEGER NOT NULL,
  quantity_before INTEGER NOT NULL,
  quantity_after INTEGER NOT NULL,
  reference_type TEXT,
  reference_id UUID,
  notes TEXT,
  performed_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_movements_warehouse ON stock_movements(warehouse_id);
CREATE INDEX idx_movements_product ON stock_movements(product_id);
CREATE INDEX idx_movements_type ON stock_movements(movement_type);
CREATE INDEX idx_movements_created ON stock_movements(created_at DESC);
CREATE INDEX idx_movements_reference ON stock_movements(reference_type, reference_id);

-- ============================================================
-- WAREHOUSE TRANSFERS
-- ============================================================

CREATE TABLE warehouse_transfers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_warehouse_id UUID NOT NULL REFERENCES warehouses(id),
  to_warehouse_id UUID NOT NULL REFERENCES warehouses(id),
  product_id UUID NOT NULL REFERENCES products(id),
  variant_id UUID REFERENCES product_variants(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  status transfer_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  initiated_by UUID REFERENCES profiles(id),
  completed_by UUID REFERENCES profiles(id),
  initiated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  CONSTRAINT transfer_different_warehouses CHECK (from_warehouse_id != to_warehouse_id)
);

CREATE INDEX idx_transfers_from ON warehouse_transfers(from_warehouse_id);
CREATE INDEX idx_transfers_to ON warehouse_transfers(to_warehouse_id);
CREATE INDEX idx_transfers_status ON warehouse_transfers(status);

-- ============================================================
-- CUSTOMERS
-- ============================================================

CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  country TEXT DEFAULT 'RU',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_customers_email ON customers(email);

-- ============================================================
-- ORDERS
-- ============================================================

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT NOT NULL UNIQUE,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  warehouse_id UUID NOT NULL REFERENCES warehouses(id),
  status order_status NOT NULL DEFAULT 'pending',
  subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(12, 2) DEFAULT 0,
  tax_amount NUMERIC(12, 2) DEFAULT 0,
  total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  notes TEXT,
  shipping_address JSONB,
  metadata JSONB DEFAULT '{}',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_number ON orders(order_number);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_warehouse ON orders(warehouse_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);

-- ============================================================
-- ORDER ITEMS
-- ============================================================

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  variant_id UUID REFERENCES product_variants(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12, 2) NOT NULL,
  discount_percent NUMERIC(5, 2) DEFAULT 0,
  total_price NUMERIC(12, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);

-- ============================================================
-- AUDIT LOG
-- ============================================================

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  action audit_action NOT NULL,
  table_name TEXT,
  record_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_table ON audit_logs(table_name);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- ============================================================
-- RATE LIMITING
-- ============================================================

CREATE TABLE rate_limits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  identifier TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(identifier, endpoint)
);

CREATE INDEX idx_rate_limits_identifier ON rate_limits(identifier, endpoint);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_warehouses_updated_at BEFORE UPDATE ON warehouses FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_suppliers_updated_at BEFORE UPDATE ON suppliers FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_variants_updated_at BEFORE UPDATE ON product_variants FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_customers_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'staff')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Generate order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
DECLARE
  v_year TEXT;
  v_seq  BIGINT;
BEGIN
  v_year := TO_CHAR(NOW(), 'YYYY');
  SELECT COUNT(*) + 1 INTO v_seq FROM orders WHERE EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM NOW());
  NEW.order_number := 'ORD-' || v_year || '-' || LPAD(v_seq::TEXT, 6, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_order_number BEFORE INSERT ON orders FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- Atomic stock reservation function
CREATE OR REPLACE FUNCTION reserve_stock(
  p_warehouse_id UUID,
  p_product_id   UUID,
  p_variant_id   UUID,
  p_quantity     INTEGER
) RETURNS BOOLEAN AS $$
DECLARE
  v_available INTEGER;
BEGIN
  -- Lock the row for update
  SELECT (quantity - reserved_quantity) INTO v_available
  FROM stock
  WHERE warehouse_id = p_warehouse_id
    AND product_id = p_product_id
    AND (variant_id = p_variant_id OR (variant_id IS NULL AND p_variant_id IS NULL))
  FOR UPDATE;

  IF v_available IS NULL OR v_available < p_quantity THEN
    RETURN FALSE;
  END IF;

  UPDATE stock
  SET reserved_quantity = reserved_quantity + p_quantity,
      updated_at = NOW()
  WHERE warehouse_id = p_warehouse_id
    AND product_id = p_product_id
    AND (variant_id = p_variant_id OR (variant_id IS NULL AND p_variant_id IS NULL));

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Release stock reservation
CREATE OR REPLACE FUNCTION release_stock_reservation(
  p_warehouse_id UUID,
  p_product_id   UUID,
  p_variant_id   UUID,
  p_quantity     INTEGER
) RETURNS VOID AS $$
BEGIN
  UPDATE stock
  SET reserved_quantity = GREATEST(0, reserved_quantity - p_quantity),
      updated_at = NOW()
  WHERE warehouse_id = p_warehouse_id
    AND product_id = p_product_id
    AND (variant_id = p_variant_id OR (variant_id IS NULL AND p_variant_id IS NULL));
END;
$$ LANGUAGE plpgsql;

-- Commit stock (deduct after fulfilled)
CREATE OR REPLACE FUNCTION commit_stock(
  p_warehouse_id UUID,
  p_product_id   UUID,
  p_variant_id   UUID,
  p_quantity     INTEGER
) RETURNS BOOLEAN AS $$
DECLARE
  v_reserved INTEGER;
BEGIN
  SELECT reserved_quantity INTO v_reserved
  FROM stock
  WHERE warehouse_id = p_warehouse_id
    AND product_id = p_product_id
    AND (variant_id = p_variant_id OR (variant_id IS NULL AND p_variant_id IS NULL))
  FOR UPDATE;

  IF v_reserved IS NULL OR v_reserved < p_quantity THEN
    RETURN FALSE;
  END IF;

  UPDATE stock
  SET quantity          = quantity - p_quantity,
      reserved_quantity = reserved_quantity - p_quantity,
      updated_at        = NOW()
  WHERE warehouse_id = p_warehouse_id
    AND product_id = p_product_id
    AND (variant_id = p_variant_id OR (variant_id IS NULL AND p_variant_id IS NULL));

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Atomic warehouse transfer
CREATE OR REPLACE FUNCTION execute_warehouse_transfer(p_transfer_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_transfer warehouse_transfers%ROWTYPE;
  v_src_qty  INTEGER;
BEGIN
  SELECT * INTO v_transfer FROM warehouse_transfers WHERE id = p_transfer_id FOR UPDATE;

  IF v_transfer.status != 'pending' THEN
    RETURN FALSE;
  END IF;

  -- Check source stock (with lock)
  SELECT quantity INTO v_src_qty
  FROM stock
  WHERE warehouse_id = v_transfer.from_warehouse_id
    AND product_id = v_transfer.product_id
    AND (variant_id = v_transfer.variant_id OR (variant_id IS NULL AND v_transfer.variant_id IS NULL))
  FOR UPDATE;

  IF v_src_qty IS NULL OR (v_src_qty - COALESCE((
    SELECT reserved_quantity FROM stock
    WHERE warehouse_id = v_transfer.from_warehouse_id
      AND product_id = v_transfer.product_id
      AND (variant_id = v_transfer.variant_id OR (variant_id IS NULL AND v_transfer.variant_id IS NULL))
  ), 0)) < v_transfer.quantity THEN
    RETURN FALSE;
  END IF;

  -- Deduct from source
  UPDATE stock
  SET quantity = quantity - v_transfer.quantity, updated_at = NOW()
  WHERE warehouse_id = v_transfer.from_warehouse_id
    AND product_id = v_transfer.product_id
    AND (variant_id = v_transfer.variant_id OR (variant_id IS NULL AND v_transfer.variant_id IS NULL));

  -- Add to destination (upsert)
  INSERT INTO stock (warehouse_id, product_id, variant_id, quantity)
  VALUES (v_transfer.to_warehouse_id, v_transfer.product_id, v_transfer.variant_id, v_transfer.quantity)
  ON CONFLICT (warehouse_id, product_id, variant_id)
  DO UPDATE SET quantity = stock.quantity + v_transfer.quantity, updated_at = NOW();

  -- Mark transfer complete
  UPDATE warehouse_transfers
  SET status = 'completed', completed_at = NOW()
  WHERE id = p_transfer_id;

  -- Log source movement
  INSERT INTO stock_movements (warehouse_id, product_id, variant_id, movement_type, quantity, quantity_before, quantity_after, reference_type, reference_id)
  SELECT v_transfer.from_warehouse_id, v_transfer.product_id, v_transfer.variant_id,
         'transfer_out', v_transfer.quantity,
         (SELECT quantity + v_transfer.quantity FROM stock WHERE warehouse_id = v_transfer.from_warehouse_id AND product_id = v_transfer.product_id AND (variant_id = v_transfer.variant_id OR (variant_id IS NULL AND v_transfer.variant_id IS NULL))),
         (SELECT quantity FROM stock WHERE warehouse_id = v_transfer.from_warehouse_id AND product_id = v_transfer.product_id AND (variant_id = v_transfer.variant_id OR (variant_id IS NULL AND v_transfer.variant_id IS NULL))),
         'warehouse_transfer', p_transfer_id;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;
