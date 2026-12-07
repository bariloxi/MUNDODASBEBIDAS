import React from 'react';
import Link from 'next/link';
import { Plus, Package } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import ProductActions from '@/components/ProductActions';
import SearchInput from '@/components/SearchInput';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const products = await prisma.product.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { brand: { contains: q, mode: 'insensitive' } },
            { barcode: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {},
    include: {
      category: true,
    },
    orderBy: {
      name: 'asc',
    },
  });

  return (
    <div className="space-y-6 max-w-6xl">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Produtos</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Cadastre e gerencie preços e itens do catálogo.
          </p>
        </div>
        <Link href="/products/new" className="btn-primary w-fit">
          <Plus size={16} />
          <span>Novo Produto</span>
        </Link>
      </header>

      <div className="clean-card !p-0 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SearchInput
            placeholder="Buscar por nome, marca ou código..."
            className="w-full sm:max-w-sm"
          />
          <span className="text-xs text-slate-500 font-medium">
            {products.length} {products.length === 1 ? 'produto' : 'produtos'}
          </span>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Categoria</th>
                <th className="text-right">Custo</th>
                <th className="text-right">Venda</th>
                <th className="text-center">Estoque</th>
                <th className="text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Package size={32} strokeWidth={1.5} />
                      <p className="text-sm font-medium">Nenhum produto encontrado</p>
                      <p className="text-xs">Cadastre um novo produto para começar.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <p className="font-semibold text-slate-900">{product.name}</p>
                      <p className="text-xs text-slate-500">
                        {[product.brand, product.volume].filter(Boolean).join(' • ') || 'Sem marca'}
                      </p>
                    </td>
                    <td>
                      <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-xs font-medium text-slate-700">
                        {product.category?.name || 'Geral'}
                      </span>
                    </td>
                    <td className="text-right text-slate-500">
                      R$ {product.costPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-right font-semibold text-slate-900">
                      R$ {product.sellPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="text-center">
                      <span
                        className={cn(
                          'inline-flex px-2 py-0.5 rounded-md text-xs font-medium',
                          product.stock <= (product.minStock || 5)
                            ? 'bg-red-50 text-red-700'
                            : 'bg-slate-100 text-slate-700'
                        )}
                      >
                        {product.stock} un
                      </span>
                    </td>
                    <td className="text-right">
                      <ProductActions productId={product.id} productName={product.name} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
