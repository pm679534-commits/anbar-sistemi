-- ============================================================
-- 003_seed_data.sql
-- Initial seed data for development and testing
-- ============================================================

-- Insert default warehouses
INSERT INTO warehouses (id, name, code, address, city, country) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Центральный склад', 'WH-001', 'ул. Ленина, 1', 'Москва', 'RU'),
  ('22222222-2222-2222-2222-222222222222', 'Восточный склад', 'WH-002', 'пр. Мира, 45', 'Владивосток', 'RU'),
  ('33333333-3333-3333-3333-333333333333', 'Западный склад', 'WH-003', 'ул. Победы, 23', 'Санкт-Петербург', 'RU');

-- Insert default categories
INSERT INTO categories (id, name, slug, description) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Электроника', 'electronics', 'Электронные устройства и компоненты'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Мебель', 'furniture', 'Офисная и домашняя мебель'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Канцтовары', 'stationery', 'Офисные принадлежности'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Инструменты', 'tools', 'Ручные и электроинструменты'),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'Текстиль', 'textile', 'Текстильные изделия');

-- Insert subcategories
INSERT INTO categories (name, slug, parent_id, description) VALUES
  ('Ноутбуки', 'laptops', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Портативные компьютеры'),
  ('Смартфоны', 'smartphones', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Мобильные телефоны'),
  ('Столы', 'tables', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbbbb', 'Офисные и обеденные столы'),
  ('Стулья', 'chairs', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Офисные и домашние стулья');

-- Insert default suppliers
INSERT INTO suppliers (id, name, code, email, phone, contact_person) VALUES
  ('99999999-9999-9999-9999-999999999991', 'ООО "ТехСнаб"', 'SUP-001', 'info@techsnab.ru', '+7 (495) 123-45-67', 'Иванов Иван'),
  ('99999999-9999-9999-9999-999999999992', 'ИП Петров', 'SUP-002', 'petrov@mail.ru', '+7 (812) 987-65-43', 'Петров Петр'),
  ('99999999-9999-9999-9999-999999999993', 'ООО "МегаПоставка"', 'SUP-003', 'sales@megapostavka.ru', '+7 (495) 555-12-34', 'Сидорова Анна');

-- Insert sample products
INSERT INTO products (id, sku, name, description, category_id, supplier_id, unit, cost_price, selling_price, barcode) VALUES
  ('ffffffff-ffff-ffff-ffff-ffffffffffff1', 'PROD-001', 'Ноутбук Dell XPS 15', 'Профессиональный ноутбук с процессором Intel i7', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '99999999-9999-9999-9999-999999999991', 'шт', 85000.00, 120000.00, '4627123456789'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff2', 'PROD-002', 'Офисный стул "Комфорт"', 'Эргономичный офисный стул с регулировкой высоты', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '99999999-9999-9999-9999-999999999992', 'шт', 8500.00, 15000.00, '4627123456790'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff3', 'PROD-003', 'Письменный стол "Классик"', 'Классический письменный стол из массива дерева', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '99999999-9999-9999-9999-999999999992', 'шт', 12000.00, 22000.00, '4627123456791'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff4', 'PROD-004', 'Набор ручек (10 шт)', 'Шариковые ручки синего цвета', 'cccccccc-cccc-cccc-cccc-cccccccccccc', '99999999-9999-9999-9999-999999999993', 'уп', 150.00, 350.00, '4627123456792'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff5', 'PROD-005', 'Смартфон Samsung Galaxy S23', 'Флагманский смартфон с камерой 200MP', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '99999999-9999-9999-9999-999999999991', 'шт', 65000.00, 95000.00, '4627123456793'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff6', 'PROD-006', 'Дрель электрическая "Мастер"', 'Профессиональная дрель 750W', 'dddddddd-dddd-dddd-dddd-dddddddddddd', '99999999-9999-9999-9999-999999999993', 'шт', 4500.00, 7500.00, '4627123456794'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff7', 'PROD-007', 'Бумага A4 (500 листов)', 'Офисная бумага для печати', 'cccccccc-cccc-cccc-cccc-cccccccccccc', '99999999-9999-9999-9999-999999999993', 'уп', 250.00, 450.00, '4627123456795'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff8', 'PROD-008', 'Монитор LG 27"', 'Профессиональный монитор 4K IPS', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '99999999-9999-9999-9999-999999999991', 'шт', 28000.00, 42000.00, '4627123456796');

-- Insert initial stock for products across warehouses
INSERT INTO stock (warehouse_id, product_id, variant_id, quantity, min_stock_level, reorder_point) VALUES
  -- Central warehouse
  ('11111111-1111-1111-1111-111111111111', 'ffffffff-ffff-ffff-ffff-ffffffffffff1', NULL, 25, 5, 10),
  ('11111111-1111-1111-1111-111111111111', 'ffffffff-ffff-ffff-ffff-ffffffffffff2', NULL, 50, 10, 20),
  ('11111111-1111-1111-1111-111111111111', 'ffffffff-ffff-ffff-ffff-ffffffffffff3', NULL, 30, 5, 10),
  ('11111111-1111-1111-1111-111111111111', 'ffffffff-ffff-ffff-ffff-ffffffffffff4', NULL, 200, 50, 100),
  ('11111111-1111-1111-1111-111111111111', 'ffffffff-ffff-ffff-ffff-ffffffffffff5', NULL, 45, 10, 20),
  ('11111111-1111-1111-1111-111111111111', 'ffffffff-ffff-ffff-ffff-ffffffffffff6', NULL, 35, 8, 15),
  ('11111111-1111-1111-1111-111111111111', 'ffffffff-ffff-ffff-ffff-ffffffffffff7', NULL, 150, 30, 50),
  ('11111111-1111-1111-1111-111111111111', 'ffffffff-ffff-ffff-ffff-ffffffffffff8', NULL, 20, 5, 10),

  -- Eastern warehouse
  ('22222222-2222-2222-2222-222222222222', 'ffffffff-ffff-ffff-ffff-ffffffffffff1', NULL, 15, 3, 8),
  ('22222222-2222-2222-2222-222222222222', 'ffffffff-ffff-ffff-ffff-ffffffffffff2', NULL, 30, 5, 15),
  ('22222222-2222-2222-2222-222222222222', 'ffffffff-ffff-ffff-ffff-ffffffffffff5', NULL, 20, 5, 10),
  ('22222222-2222-2222-2222-222222222222', 'ffffffff-ffff-ffff-ffff-ffffffffffff7', NULL, 80, 20, 40),

  -- Western warehouse
  ('33333333-3333-3333-3333-333333333333', 'ffffffff-ffff-ffff-ffff-ffffffffffff1', NULL, 18, 3, 8),
  ('33333333-3333-3333-3333-333333333333', 'ffffffff-ffff-ffff-ffff-ffffffffffff3', NULL, 22, 5, 10),
  ('33333333-3333-3333-3333-333333333333', 'ffffffff-ffff-ffff-ffff-ffffffffffff4', NULL, 120, 30, 60),
  ('33333333-3333-3333-3333-333333333333', 'ffffffff-ffff-ffff-ffff-ffffffffffff6', NULL, 25, 5, 12),
  ('33333333-3333-3333-3333-333333333333', 'ffffffff-ffff-ffff-ffff-ffffffffffff8', NULL, 12, 3, 6);

-- Insert sample customers
INSERT INTO customers (id, name, email, phone, city) VALUES
  ('88888888-8888-8888-8888-888888888881', 'ООО "Рога и Копыта"', 'info@rogaikopyta.ru', '+7 (495) 111-22-33', 'Москва'),
  ('88888888-8888-8888-8888-888888888882', 'ИП Васильев', 'vasiliev@example.com', '+7 (812) 222-33-44', 'Санкт-Петербург'),
  ('88888888-8888-8888-8888-888888888883', 'ООО "Стройком"', 'sales@stroykom.ru', '+7 (495) 333-44-55', 'Москва');
