import React from 'react';
import { Package, AlertCircle, TrendingDown } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import StockAdjuster from '@/components/StockAdjuster';
import SearchInput from '@/components/SearchInput';
import { cn, formatDateTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

async function getInventoryData(search?: string) {
  const productsRaw = await prisma.product.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { brand: { contains: search, mode: 'insensitive' } },
            { barcode: { contains: search, mode: 'insensitive' } },
          ],
        }
      : undefined,
    include: {
      saleItems: true,
    },
    orderBy: { name: 'asc' },
  });

  const products = productsRaw.map((p) => ({
    ...p,
    sold: p.saleItems.reduce((acc, item) => acc + item.quantity, 0),
  }));

  const sales = await prisma.sale.findMany({
    where: { status: { not: 'CANCELADA' } },
    include: {
      items: {
        include: { product: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  const history = sales.flatMap((sale) =>
    sale.items.map((item) => ({
      id: `${sale.id}-${item.id}`,
      date: sale.createdAt,
      product: item.product.name,
      quantity: item.quantity,
    }))
  );

  const lowStockCount = products.filter((p) => p.stock <= (p.minStock || 5)).length;
  const totalUnits = products.reduce((acc, p) => acc + (p.stock || 0), 0);

  return { products, history, lowStockCount, totalUnits };
}

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const { products, history, lowStockCount, totalUnits } = await getInventoryData(q);

  return (
    <div className="space-y-6 max-w-6xl">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Estoque</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Ajuste quantidades e acompanhe alertas de reposição.
          </p>
        </div>
        <div className="text-xs font-medium text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg w-fit">
          {products.length} {products.length === 1 ? 'item' : 'itens'} cadastrados
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="clean-card flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Total em Estoque</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{totalUnits} un</p>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-100 text-slate-700">
            <Package size={18} />
          </div>
        </div>

        <div className="clean-card flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Alertas de Reposição</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{lowStockCount}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-red-50 text-red-600">
            <AlertCircle size={18} />
          </div>
        </div>

        <div className="clean-card flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Saídas Recentes</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{history.length}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-100 text-slate-700">
            <TrendingDown size={18} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 clean-card !p-0 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900">Inventário</h2>
            <SearchInput placeholder="Filtrar produto..." className="w-full sm:w-64" />
          </div>
          <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th className="text-center">Vendidos</th>
                  <th className="text-center">Atual</th>
                  <th className="text-right">Ajustar</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-sm text-slate-400">
                      Nenhum produto encontrado.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <p className="font-semibold text-slate-900">{p.name}</p>
                        <p className="text-xs text-slate-500">{p.brand || 'Sem marca'}</p>
                      </td>
                      <td className="text-center text-slate-600 font-medium">{p.sold} un</td>
                      <td className="text-center">
                        <span
                          className={cn(
                            'inline-flex px-2 py-0.5 rounded-md text-xs font-medium',
                            p.stock <= (p.minStock || 5)
                              ? 'bg-red-50 text-red-700'
                              : 'bg-slate-100 text-slate-700'
                          )}
                        >
                          {p.stock} un
                        </span>
                      </td>
                      <td className="text-right">
                        <StockAdjuster productId={p.id} initialStock={p.stock} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="clean-card !p-0 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">Movimentações Recentes</h2>
          </div>
          <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th className="text-right">Saída</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="py-12 text-center text-sm text-slate-400">
                      Sem movimentações recentes.
                    </td>
                  </tr>
                ) : (
                  history.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <p className="font-medium text-slate-900">{item.product}</p>
                        <p className="text-xs text-slate-400">
                          {formatDateTime(item.date.toISOString())}
                        </p>
                      </td>
                      <td className="text-right">
                        <span className="inline-flex px-2 py-0.5 rounded bg-red-50 text-red-700 text-xs font-medium">
                          -{item.quantity}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
