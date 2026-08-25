import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { exportRateLimit } from '@/lib/rate-limit';
import { createAuditLog, getClientInfo } from '@/lib/audit';

interface ProductWithStock {
  id: string;
  name: string;
  sku: string;
  unit: string;
  cost_price: number;
  selling_price: number;
  description: string | null;
  barcode: string | null;
  brand: string | null;
  category: { id: string; name: string } | null;
  stock?: Array<{
    warehouse_id: string;
    quantity: number;
    reserved_quantity: number;
    warehouses?: { id: string; name: string } | null;
  }> | null;
}

export async function GET(req: NextRequest) {
  // Rate limiting
  const limitCheck = exportRateLimit(req);
  if (!limitCheck.success) {
    return NextResponse.json({ error: 'Слишком много запросов. Попробуйте позже.' }, { status: 429 });
  }

  // Auth check
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
  }

  // Parse query params
  const { searchParams } = new URL(req.url);
  const filter = searchParams.get('filter') || 'all';
  const warehouseId = searchParams.get('warehouse_id');
  const categoryId = searchParams.get('category_id');

  try {
    // Fetch categories
    const { data: categories } = await supabase.from('categories').select('*').eq('is_active', true);

    // Build products query
    let query = supabase
      .from('products')
      .select(`
        *,
        category:categories(id, name),
        supplier:suppliers(name),
        stock(warehouse_id, quantity, reserved_quantity, warehouses(id, name))
      `);

    if (categoryId) query = query.eq('category_id', categoryId);
    query = query.eq('is_active', true);

    const { data: products, error: fetchError } = await query;
    if (fetchError) throw fetchError;

    // Filter by stock status
    let filteredProducts: ProductWithStock[] = (products || []) as ProductWithStock[];
    if (filter === 'in_stock') {
      filteredProducts = filteredProducts.filter((p: ProductWithStock) =>
        p.stock && p.stock.some((s: any) => (!warehouseId || s.warehouse_id === warehouseId) && s.quantity > 0)
      );
    } else if (filter === 'out_of_stock') {
      filteredProducts = filteredProducts.filter((p: ProductWithStock) =>
        !p.stock || p.stock.every((s: any) => (!warehouseId || s.warehouse_id === warehouseId) && s.quantity === 0)
      );
    }

    if (warehouseId) {
      filteredProducts = filteredProducts.map((p: ProductWithStock): ProductWithStock => ({
        ...p,
        stock: p.stock?.filter((s: any) => s.warehouse_id === warehouseId) || []
      }));
    }

    // Generate CommerceML 2.x XML
    const timestamp = new Date().toISOString();

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<КоммерческаяИнформация ВерсияСхемы="2.10" ДатаФормирования="${timestamp}">
  <Классификатор>
    <Ид>classifier</Ид>
    <Наименование>Классификатор товаров</Наименование>
    <Группы>`;

    // Add categories
    (categories || []).forEach(cat => {
      xml += `
      <Группа>
        <Ид>${cat.id}</Ид>
        <Наименование>${escapeXml(cat.name)}</Наименование>
      </Группа>`;
    });

    xml += `
    </Группы>
  </Классификатор>
  <Каталог>
    <Ид>catalog</Ид>
    <Наименование>Каталог товаров</Наименование>
    <Товары>`;

    // Add products
    filteredProducts.forEach(product => {
      xml += `
      <Товар>
        <Ид>${product.id}</Ид>
        <Наименование>${escapeXml(product.name)}</Наименование>
        <Артикул>${escapeXml(product.sku)}</Артикул>
        <БазоваяЕдиница Код="796" НаименованиеПолное="${escapeXml(product.unit)}" МеждународноеСокращение="PCE">${escapeXml(product.unit)}</БазоваяЕдиница>`;

      if (product.category) {
        xml += `
        <Группы>
          <Ид>${product.category.id}</Ид>
        </Группы>`;
      }

      if (product.description) {
        xml += `
        <Описание>${escapeXml(product.description)}</Описание>`;
      }

      if (product.barcode) {
        xml += `
        <Штрихкод>${escapeXml(product.barcode)}</Штрихкод>`;
      }

      if (product.brand) {
        xml += `
        <ЗначенияРеквизитов>
          <ЗначениеРеквизита>
            <Наименование>Бренд</Наименование>
            <Значение>${escapeXml(product.brand)}</Значение>
          </ЗначениеРеквизита>
        </ЗначенияРеквизитов>`;
      }

      xml += `
      </Товар>`;
    });

    xml += `
    </Товары>
  </Каталог>
  <ПакетПредложений>
    <Ид>offers</Ид>
    <Наименование>Пакет предложений</Наименование>
    <Предложения>`;

    // Add offers (prices and stock)
    filteredProducts.forEach(product => {
      xml += `
      <Предложение>
        <Ид>${product.id}</Ид>
        <Наименование>${escapeXml(product.name)}</Наименование>
        <Артикул>${escapeXml(product.sku)}</Артикул>
        <БазоваяЕдиница>${escapeXml(product.unit)}</БазоваяЕдиница>
        <Цены>
          <Цена>
            <ИдТипаЦены>sale</ИдТипаЦены>
            <Представление>Розничная</Представление>
            <ЦенаЗаЕдиницу>${product.selling_price}</ЦенаЗаЕдиницу>
            <Валюта>RUB</Валюта>
          </Цена>
          <Цена>
            <ИдТипаЦены>cost</ИдТипаЦены>
            <Представление>Закупочная</Представление>
            <ЦенаЗаЕдиницу>${product.cost_price}</ЦенаЗаЕдиницу>
            <Валюта>RUB</Валюта>
          </Цена>
        </Цены>`;

      // Stock by warehouse
      if (product.stock && product.stock.length > 0) {
        xml += `
        <Остатки>`;
        product.stock.forEach((s) => {
          xml += `
          <Остаток>
            <Склад>
              <Ид>${s.warehouse_id}</Ид>
              <Наименование>${escapeXml((s as any).warehouses?.name || 'Склад')}</Наименование>
            </Склад>
            <Количество>${s.quantity}</Количество>
          </Остаток>`;
        });
        xml += `
        </Остатки>`;
      }

      xml += `
      </Предложение>`;
    });

    xml += `
    </Предложения>
  </ПакетПредложений>
</КоммерческаяИнформация>`;

    // Audit log
    const clientInfo = getClientInfo(req);
    await createAuditLog({
      userId: user.id,
      action: 'export',
      metadata: { format: 'xml_1c', filter, warehouse_id: warehouseId, category_id: categoryId, count: filteredProducts.length },
      ...clientInfo
    });

    // Return XML
    const filename = `products_1c_${new Date().toISOString().split('T')[0]}.xml`;
    return new NextResponse(xml, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error: any) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Ошибка при экспорте данных', details: error.message }, { status: 500 });
  }
}

function escapeXml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
