import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { exportRateLimit } from '@/lib/rate-limit';
import { createAuditLog, getClientInfo } from '@/lib/audit';
import * as XLSX from 'xlsx';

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
    // Build query
    let query = supabase
      .from('products')
      .select(`
        *,
        category:categories(name),
        supplier:suppliers(name),
        stock(warehouse_id, quantity, warehouses(name))
      `);

    if (categoryId) query = query.eq('category_id', categoryId);
    query = query.eq('is_active', true);

    const { data: products, error: fetchError } = await query;
    if (fetchError) throw fetchError;

    // Filter by stock status
    let filteredProducts: any[] = products || [];
    if (filter === 'in_stock') {
      filteredProducts = filteredProducts.filter((p: any) =>
        p.stock && p.stock.some((s: any) => (!warehouseId || s.warehouse_id === warehouseId) && s.quantity > 0)
      );
    } else if (filter === 'out_of_stock') {
      filteredProducts = filteredProducts.filter((p: any) =>
        !p.stock || p.stock.every((s: any) => (!warehouseId || s.warehouse_id === warehouseId) && s.quantity === 0)
      );
    }

    if (warehouseId) {
      filteredProducts = filteredProducts.map(p => ({
        ...p,
        stock: p.stock?.filter((s: any) => s.warehouse_id === warehouseId)
      }));
    }

    // Create workbook
    const workbook = XLSX.utils.book_new();

    // Sheet 1: All Products
    const productsData = filteredProducts.map(p => ({
      'SKU': p.sku,
      'Название': p.name,
      'Категория': p.category?.name || '—',
      'Поставщик': p.supplier?.name || '—',
      'Бренд': p.brand || '—',
      'Единица': p.unit,
      'Цена закупки': p.cost_price,
      'Цена продажи': p.selling_price,
      'Штрихкод': p.barcode || '—',
      'Статус': p.is_active ? 'Активен' : 'Неактивен'
    }));
    const productsSheet = XLSX.utils.json_to_sheet(productsData);
    XLSX.utils.book_append_sheet(workbook, productsSheet, 'Товары');

    // Sheet 2: Stock by Warehouse
    const stockData: any[] = [];
    filteredProducts.forEach(p => {
      if (p.stock && p.stock.length > 0) {
        p.stock.forEach((s: any) => {
          stockData.push({
            'Склад': s.warehouses?.name || '—',
            'SKU': p.sku,
            'Товар': p.name,
            'Количество': s.quantity,
            'Статус': s.quantity > 0 ? 'В наличии' : 'Нет на складе'
          });
        });
      }
    });
    const stockSheet = XLSX.utils.json_to_sheet(stockData);
    XLSX.utils.book_append_sheet(workbook, stockSheet, 'Остатки по складам');

    // Sheet 3: Summary
    const totalProducts = filteredProducts.length;
    const totalStock = stockData.reduce((sum, s) => sum + s['Количество'], 0);
    const summaryData = [
      { 'Показатель': 'Всего товаров', 'Значение': totalProducts },
      { 'Показатель': 'Общий остаток (шт)', 'Значение': totalStock },
      { 'Показатель': 'Товаров в наличии', 'Значение': filteredProducts.filter(p => p.stock?.some((s: any) => s.quantity > 0)).length },
      { 'Показатель': 'Товаров нет на складе', 'Значение': filteredProducts.filter(p => !p.stock || p.stock.every((s: any) => s.quantity === 0)).length }
    ];
    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Сводка');

    // Generate buffer
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    // Audit log
    const clientInfo = getClientInfo(req);
    await createAuditLog({
      userId: user.id,
      action: 'export',
      metadata: { format: 'xlsx', filter, warehouse_id: warehouseId, category_id: categoryId, count: totalProducts },
      ...clientInfo
    });

    // Return file
    const filename = `products_export_${new Date().toISOString().split('T')[0]}.xlsx`;
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error: any) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Ошибка при экспорте данных', details: error.message }, { status: 500 });
  }
}
