-- ============================================================
-- 002_row_level_security.sql
-- Row Level Security Policies for Multi-Warehouse Inventory System
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouse_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

CREATE OR REPLACE FUNCTION auth.user_role()
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION auth.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin');
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION auth.is_manager_or_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'));
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- PROFILES
-- ============================================================

-- Users can read their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile (except role)
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM profiles WHERE id = auth.uid()));

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (auth.is_admin());

-- Admins can update any profile
CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  USING (auth.is_admin());

-- Managers can view staff profiles
CREATE POLICY "Managers can view staff profiles"
  ON profiles FOR SELECT
  USING (auth.is_manager_or_admin() OR auth.uid() = id);

-- ============================================================
-- WAREHOUSES
-- ============================================================

-- All authenticated users can read active warehouses
CREATE POLICY "Authenticated users can view active warehouses"
  ON warehouses FOR SELECT
  USING (auth.uid() IS NOT NULL AND is_active = true);

-- Admins can manage warehouses
CREATE POLICY "Admins can manage warehouses"
  ON warehouses FOR ALL
  USING (auth.is_admin())
  WITH CHECK (auth.is_admin());

-- ============================================================
-- CATEGORIES
-- ============================================================

-- All authenticated users can read active categories
CREATE POLICY "Authenticated users can view active categories"
  ON categories FOR SELECT
  USING (auth.uid() IS NOT NULL AND is_active = true);

-- Admins and managers can manage categories
CREATE POLICY "Managers can manage categories"
  ON categories FOR ALL
  USING (auth.is_manager_or_admin())
  WITH CHECK (auth.is_manager_or_admin());

-- ============================================================
-- SUPPLIERS
-- ============================================================

-- All authenticated users can read active suppliers
CREATE POLICY "Authenticated users can view active suppliers"
  ON suppliers FOR SELECT
  USING (auth.uid() IS NOT NULL AND is_active = true);

-- Admins and managers can manage suppliers
CREATE POLICY "Managers can manage suppliers"
  ON suppliers FOR ALL
  USING (auth.is_manager_or_admin())
  WITH CHECK (auth.is_manager_or_admin());

-- ============================================================
-- PRODUCTS
-- ============================================================

-- All authenticated users can read active products
CREATE POLICY "Authenticated users can view active products"
  ON products FOR SELECT
  USING (auth.uid() IS NOT NULL AND is_active = true);

-- Admins and managers can create products
CREATE POLICY "Managers can create products"
  ON products FOR INSERT
  WITH CHECK (auth.is_manager_or_admin());

-- Admins and managers can update products
CREATE POLICY "Managers can update products"
  ON products FOR UPDATE
  USING (auth.is_manager_or_admin())
  WITH CHECK (auth.is_manager_or_admin());

-- Only admins can delete products
CREATE POLICY "Admins can delete products"
  ON products FOR DELETE
  USING (auth.is_admin());

-- ============================================================
-- PRODUCT VARIANTS
-- ============================================================

-- All authenticated users can read active variants
CREATE POLICY "Authenticated users can view active variants"
  ON product_variants FOR SELECT
  USING (auth.uid() IS NOT NULL AND is_active = true);

-- Admins and managers can manage variants
CREATE POLICY "Managers can manage variants"
  ON product_variants FOR ALL
  USING (auth.is_manager_or_admin())
  WITH CHECK (auth.is_manager_or_admin());

-- ============================================================
-- STOCK
-- ============================================================

-- All authenticated users can read stock
CREATE POLICY "Authenticated users can view stock"
  ON stock FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Admins and managers can update stock
CREATE POLICY "Managers can update stock"
  ON stock FOR UPDATE
  USING (auth.is_manager_or_admin())
  WITH CHECK (auth.is_manager_or_admin());

-- Admins and managers can insert stock
CREATE POLICY "Managers can insert stock"
  ON stock FOR INSERT
  WITH CHECK (auth.is_manager_or_admin());

-- Only admins can delete stock records
CREATE POLICY "Admins can delete stock"
  ON stock FOR DELETE
  USING (auth.is_admin());

-- ============================================================
-- STOCK MOVEMENTS
-- ============================================================

-- All authenticated users can read stock movements
CREATE POLICY "Authenticated users can view stock movements"
  ON stock_movements FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Only system (via functions) should insert movements
-- But we need a policy for manager/admin initiated movements
CREATE POLICY "Managers can insert stock movements"
  ON stock_movements FOR INSERT
  WITH CHECK (auth.is_manager_or_admin());

-- ============================================================
-- WAREHOUSE TRANSFERS
-- ============================================================

-- All authenticated users can read transfers
CREATE POLICY "Authenticated users can view transfers"
  ON warehouse_transfers FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Managers can create transfers
CREATE POLICY "Managers can create transfers"
  ON warehouse_transfers FOR INSERT
  WITH CHECK (auth.is_manager_or_admin());

-- Managers can update transfers
CREATE POLICY "Managers can update transfers"
  ON warehouse_transfers FOR UPDATE
  USING (auth.is_manager_or_admin())
  WITH CHECK (auth.is_manager_or_admin());

-- ============================================================
-- CUSTOMERS
-- ============================================================

-- All authenticated users can read customers
CREATE POLICY "Authenticated users can view customers"
  ON customers FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Managers can manage customers
CREATE POLICY "Managers can manage customers"
  ON customers FOR ALL
  USING (auth.is_manager_or_admin())
  WITH CHECK (auth.is_manager_or_admin());

-- ============================================================
-- ORDERS
-- ============================================================

-- All authenticated users can read orders
CREATE POLICY "Authenticated users can view orders"
  ON orders FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Managers can create orders
CREATE POLICY "Managers can create orders"
  ON orders FOR INSERT
  WITH CHECK (auth.is_manager_or_admin());

-- Managers can update orders
CREATE POLICY "Managers can update orders"
  ON orders FOR UPDATE
  USING (auth.is_manager_or_admin())
  WITH CHECK (auth.is_manager_or_admin());

-- Only admins can delete orders
CREATE POLICY "Admins can delete orders"
  ON orders FOR DELETE
  USING (auth.is_admin());

-- ============================================================
-- ORDER ITEMS
-- ============================================================

-- Users can read order items if they can read the order
CREATE POLICY "Authenticated users can view order items"
  ON order_items FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Managers can manage order items
CREATE POLICY "Managers can manage order items"
  ON order_items FOR ALL
  USING (auth.is_manager_or_admin())
  WITH CHECK (auth.is_manager_or_admin());

-- ============================================================
-- AUDIT LOGS
-- ============================================================

-- Users can read their own audit logs
CREATE POLICY "Users can view own audit logs"
  ON audit_logs FOR SELECT
  USING (auth.uid() = user_id);

-- Admins can read all audit logs
CREATE POLICY "Admins can view all audit logs"
  ON audit_logs FOR SELECT
  USING (auth.is_admin());

-- System can insert audit logs (all authenticated users for their actions)
CREATE POLICY "System can insert audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================================
-- RATE LIMITS
-- ============================================================

-- No direct user access to rate_limits table
-- Only accessed via backend functions with service role
