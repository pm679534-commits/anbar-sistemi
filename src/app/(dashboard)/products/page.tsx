import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Filter } from 'lucide-react';
import { formatCurrency, formatNumber } from '@/lib/utils';

interface ProductWithDetails {
  id: string;
  sku: string;
  name: string;
  selling_price: number;
  is_active: boolean;
  category: {
    name: string;
  } | null;
  supplier: {
    name: string;
  } | null;
  stock: Array<{
    quantity: number;
  }>;
}

interface PageProps {
  searchParams: {
    search?: string;
    category?: string;
    status?: string;
    page?: string;
  };
}

const ITEMS_PER_PAGE = 20;

export default async function ProductsPage({ searchParams }: PageProps) {
  const supabase = await createClient();

  const search = searchParams.search || '';
  const categoryFilter = searchParams.category || '';
  const statusFilter = searchParams.status || '';
  const currentPage = parseInt(searchParams.page || '1', 10);
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;

  // Build query
  let query = supabase
    .from('products')
    .select(`
      id,
      sku,
      name,
      selling_price,
      is_active,
      category:categories(name),
      supplier:suppliers(name),
      stock(quantity)
    `, { count: 'exact' });

  // Apply filters
  if (search) {
    query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`);
  }

  if (categoryFilter) {
    query = query.eq('category_id', categoryFilter);
  }

  if (statusFilter === 'active') {
    query = query.eq('is_active', true);
  } else if (statusFilter === 'inactive') {
    query = query.eq('is_active', false);
  }

  // Apply pagination and ordering
  query = query
    .order('created_at', { ascending: false })
    .range(offset, offset + ITEMS_PER_PAGE - 1);

  const { data: products, error, count } = await query;

  // Fetch categories for filter dropdown
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name')
    .order('name');

  if (error) {
    console.error('Error fetching products:', error);
  }

  const productsWithStock = (products || []).map((product: ProductWithDetails) => ({
    ...product,
    total_stock: product.stock?.reduce(
      (sum: number, entry: { quantity: number }) => sum + entry.quantity,
      0
    ) || 0,
  }));

  const totalPages = Math.ceil((count || 0) / ITEMS_PER_PAGE);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Товары</h1>
          <p className="mt-2 text-sm text-slate-600">
            Управление товарами и запасами
          </p>
        </div>
        <Button asChild>
          <Link href="/products/new" className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Добавить товар
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Фильтры</CardTitle>
        </CardHeader>
        <CardContent>
          <form action="/products" method="get" className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  type="text"
                  name="search"
                  placeholder="Поиск по названию или SKU..."
                  defaultValue={search}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="sm:w-48">
              <select
                name="category"
                defaultValue={categoryFilter}
                className="w-full h-10 px-3 py-2 text-sm border border-slate-200 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Все категории</option>
                {categories?.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:w-40">
              <select
                name="status"
                defaultValue={statusFilter}
                className="w-full h-10 px-3 py-2 text-sm border border-slate-200 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Все статусы</option>
                <option value="active">Активные</option>
                <option value="inactive">Неактивные</option>
              </select>
            </div>

            <Button type="submit" variant="outline" className="sm:w-auto">
              <Filter className="w-4 h-4 mr-2" />
              Применить
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Список товаров</CardTitle>
              <CardDescription>
                Всего найдено: {formatNumber(count || 0)} товаров
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Название</TableHead>
                  <TableHead>Категория</TableHead>
                  <TableHead>Поставщик</TableHead>
                  <TableHead className="text-right">Запас</TableHead>
                  <TableHead className="text-right">Цена</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {productsWithStock.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-slate-500 py-8">
                      {search || categoryFilter || statusFilter
                        ? 'Товары не найдены. Попробуйте изменить фильтры.'
                        : 'Нет товаров. Добавьте первый товар.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  productsWithStock.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-mono text-sm">
                        {product.sku}
                      </TableCell>
                      <TableCell className="font-medium">
                        <Link
                          href={`/products/${product.id}`}
                          className="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {product.name}
                        </Link>
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {product.category?.name || '—'}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {product.supplier?.name || '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          variant={
                            product.total_stock === 0
                              ? 'destructive'
                              : product.total_stock <= 10
                              ? 'warning'
                              : 'success'
                          }
                        >
                          {formatNumber(product.total_stock)} шт
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(product.selling_price)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={product.is_active ? 'success' : 'secondary'}>
                          {product.is_active ? 'Активен' : 'Неактивен'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/products/${product.id}`}>
                            Открыть
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-6 border-t border-slate-200">
              <div className="text-sm text-slate-600">
                Страница {currentPage} из {totalPages}
              </div>
              <div className="flex gap-2">
                {currentPage > 1 && (
                  <Button variant="outline" size="sm" asChild>
                    <Link
                      href={{
                        pathname: '/products',
                        query: {
                          ...searchParams,
                          page: currentPage - 1,
                        },
                      }}
                    >
                      Назад
                    </Link>
                  </Button>
                )}
                {currentPage < totalPages && (
                  <Button variant="outline" size="sm" asChild>
                    <Link
                      href={{
                        pathname: '/products',
                        query: {
                          ...searchParams,
                          page: currentPage + 1,
                        },
                      }}
                    >
                      Вперёд
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
