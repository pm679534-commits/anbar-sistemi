import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Package,
  TrendingDown,
  AlertCircle,
  ShoppingCart,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp
} from 'lucide-react';
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils';
import { DashboardStats, StockMovement, Product } from '@/types';

interface StockMovementWithDetails extends StockMovement {
  product: {
    name: string;
    sku: string;
  } | null;
  warehouse: {
    name: string;
  } | null;
  user: {
    full_name: string | null;
  } | null;
}

interface StockWithProduct {
  quantity: number;
  product: {
    cost_price: number;
  } | null;
}

interface LowStockProduct extends Omit<Product, 'category'> {
  total_stock: number;
  category: {
    name: string;
  } | null;
  minimum_stock: number;
}

const movementTypeLabels: Record<string, string> = {
  purchase: 'Закупка',
  sale: 'Продажа',
  transfer_in: 'Поступление',
  transfer_out: 'Списание',
  adjustment: 'Корректировка',
  return: 'Возврат',
  reservation: 'Резервирование',
  reservation_release: 'Снятие резерва',
};

const movementTypeColors: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info'> = {
  purchase: 'success',
  sale: 'info',
  transfer_in: 'success',
  transfer_out: 'warning',
  adjustment: 'secondary',
  return: 'warning',
  reservation: 'info',
  reservation_release: 'secondary',
};

export default async function DashboardPage() {
  const supabase = await createClient();

  // Fetch dashboard stats
  const [
    productsResult,
    stockResult,
    lowStockResult,
    ordersResult,
    movementsResult,
    lowStockProductsResult
  ] = await Promise.all([
    // Total products count
    supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true),

    // Total stock value - sum all stock entries
    supabase
      .from('stock')
      .select('quantity, product:products(cost_price)'),

    // Low stock products count
    supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .lt('minimum_stock', 10),

    // Pending orders count
    supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),

    // Recent stock movements (last 10)
    supabase
      .from('stock_movements')
      .select(`
        *,
        product:products(name, sku),
        warehouse:warehouses(name),
        user:profiles(full_name)
      `)
      .order('created_at', { ascending: false })
      .limit(10),

    // Low stock products with details
    supabase
      .from('products')
      .select(`
        *,
        category:categories(name),
        stock(quantity)
      `)
      .eq('is_active', true)
  ]);

  // Calculate stats
  const totalProducts = productsResult.count || 0;

  let totalStockValue = 0;
  if (stockResult.data) {
    const stockData: StockWithProduct[] = stockResult.data as StockWithProduct[];
    totalStockValue = stockData.reduce((sum: number, entry: StockWithProduct) => {
      const price = entry.product?.cost_price || 0;
      return sum + (entry.quantity * price);
    }, 0);
  }

  const lowStockCount = lowStockResult.count || 0;
  const pendingOrders = ordersResult.count || 0;

  const recentMovements = (movementsResult.data || []) as StockMovementWithDetails[];

  // Process low stock products
  let lowStockProducts: LowStockProduct[] = [];
  if (lowStockProductsResult.data) {
    const productsData = lowStockProductsResult.data as Array<Product & { stock?: Array<{ quantity: number }> }>;
    lowStockProducts = productsData
      .map((product): LowStockProduct => {
        const totalStock = product.stock?.reduce(
          (sum: number, entry: { quantity: number }) => sum + entry.quantity,
          0
        ) || 0;
        return {
          ...product,
          total_stock: totalStock,
          minimum_stock: product.minimum_stock || 0,
        } as LowStockProduct;
      })
      .filter((product: LowStockProduct) => product.total_stock <= 10)
      .sort((a: LowStockProduct, b: LowStockProduct) => a.total_stock - b.total_stock)
      .slice(0, 5);
  }

  // Calculate mock sales trend data (you can replace with actual data)
  const salesTrendData = [
    { month: 'Янв', sales: 45000 },
    { month: 'Фев', sales: 52000 },
    { month: 'Мар', sales: 48000 },
    { month: 'Апр', sales: 61000 },
    { month: 'Май', sales: 55000 },
    { month: 'Июн', sales: 67000 },
  ];

  const stats: DashboardStats = {
    totalProducts,
    totalStockValue,
    lowStockCount,
    pendingOrders,
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Панель управления</h1>
        <p className="mt-2 text-sm text-slate-600">
          Обзор вашей системы управления складом
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Всего товаров
            </CardTitle>
            <Package className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {formatNumber(stats.totalProducts)}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Активных товаров в системе
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Стоимость склада
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {formatCurrency(stats.totalStockValue)}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Общая стоимость запасов
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Мало на складе
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {formatNumber(stats.lowStockCount)}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Товаров требуют пополнения
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Ожидающие заказы
            </CardTitle>
            <ShoppingCart className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {formatNumber(stats.pendingOrders)}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Заказов в обработке
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Stock Movements */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Последние движения</CardTitle>
            <CardDescription>
              Последние 10 операций со складом
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Товар</TableHead>
                    <TableHead>Тип</TableHead>
                    <TableHead className="text-right">Количество</TableHead>
                    <TableHead>Дата</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentMovements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-slate-500">
                        Нет движений
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentMovements.map((movement) => (
                      <TableRow key={movement.id}>
                        <TableCell className="font-medium">
                          <div className="flex flex-col">
                            <span className="text-sm text-slate-900">
                              {movement.product?.name || 'Неизвестно'}
                            </span>
                            <span className="text-xs text-slate-500">
                              {movement.product?.sku}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={movementTypeColors[movement.movement_type]}>
                            {movementTypeLabels[movement.movement_type] || movement.movement_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            {['purchase', 'transfer_in', 'return', 'reservation_release'].includes(movement.movement_type) ? (
                              <ArrowUpRight className="w-3 h-3 text-green-600" />
                            ) : (
                              <ArrowDownRight className="w-3 h-3 text-red-600" />
                            )}
                            <span className="font-medium">
                              {formatNumber(movement.quantity)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-slate-500">
                          {formatDate(movement.created_at, 'short')}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Alert */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-amber-500" />
              Товары заканчиваются
            </CardTitle>
            <CardDescription>
              Требуется срочное пополнение запасов
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {lowStockProducts.length === 0 ? (
                <p className="text-center text-slate-500 py-4">
                  Все товары в наличии
                </p>
              ) : (
                lowStockProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">{product.name}</p>
                      <p className="text-sm text-slate-500">
                        {product.sku} • {product.category?.name || 'Без категории'}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant={product.total_stock === 0 ? 'destructive' : 'warning'}
                        className="text-sm"
                      >
                        {product.total_stock === 0 ? 'Нет в наличии' : `${product.total_stock} шт`}
                      </Badge>
                      <p className="text-xs text-slate-500 mt-1">
                        Мин: {product.minimum_stock}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sales Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Тренд продаж</CardTitle>
          <CardDescription>
            Динамика продаж за последние 6 месяцев
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-end justify-between gap-4">
            {salesTrendData.map((data, index) => {
              const maxSales = Math.max(...salesTrendData.map(d => d.sales));
              const heightPercent = (data.sales / maxSales) * 100;

              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div className="text-xs font-medium text-slate-600 mb-1">
                    {formatCurrency(data.sales)}
                  </div>
                  <div
                    className="w-full bg-gradient-to-t from-blue-600 to-purple-600 rounded-t-md transition-all hover:opacity-80"
                    style={{ height: `${heightPercent}%` }}
                  />
                  <div className="text-sm font-medium text-slate-700">
                    {data.month}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
