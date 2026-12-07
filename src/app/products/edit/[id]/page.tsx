import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import { getCategories, getProduct, updateProduct } from '@/lib/actions';
import { redirect } from 'next/navigation';

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = parseInt(id);
  const [product, categories] = await Promise.all([
    getProduct(productId),
    getCategories(),
  ]);

  if (!product) {
    redirect('/products');
  }

  const updateProductWithId = updateProduct.bind(null, productId);

  return (
    <div className="max-w-3xl space-y-6">
      <header className="flex items-center gap-3">
        <Link
          href="/products"
          className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Editar Produto</h1>
          <p className="text-sm text-slate-500">ID #{product.id}</p>
        </div>
      </header>

      <div className="clean-card">
        <form action={updateProductWithId} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
                Informações Básicas
              </h2>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">Nome *</label>
                <input
                  required
                  name="name"
                  type="text"
                  defaultValue={product.name}
                  className="input-clean"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 block">Categoria *</label>
                  <select
                    required
                    name="categoryId"
                    defaultValue={product.categoryId}
                    className="input-clean"
                  >
                    <option value="">Selecione...</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 block">Marca</label>
                  <input
                    name="brand"
                    type="text"
                    defaultValue={product.brand || ''}
                    className="input-clean"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 block">Volume</label>
                  <input
                    name="volume"
                    type="text"
                    defaultValue={product.volume || ''}
                    className="input-clean"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 block">Código de Barras</label>
                  <input
                    name="barcode"
                    type="text"
                    defaultValue={product.barcode || ''}
                    className="input-clean"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
                Preços e Estoque
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 block">Custo (R$) *</label>
                  <input
                    required
                    name="costPrice"
                    type="number"
                    step="0.01"
                    defaultValue={product.costPrice}
                    className="input-clean"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 block">Venda (R$) *</label>
                  <input
                    required
                    name="sellPrice"
                    type="number"
                    step="0.01"
                    defaultValue={product.sellPrice}
                    className="input-clean font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 block">Estoque Atual *</label>
                  <input
                    required
                    name="stock"
                    type="number"
                    defaultValue={product.stock}
                    className="input-clean"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 block">Estoque Mínimo *</label>
                  <input
                    required
                    name="minStock"
                    type="number"
                    defaultValue={product.minStock}
                    className="input-clean"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">Validade</label>
                <input
                  name="expiry"
                  type="date"
                  defaultValue={
                    product.expiry ? new Date(product.expiry).toISOString().split('T')[0] : ''
                  }
                  className="input-clean"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <Link href="/products" className="btn-secondary">
              Cancelar
            </Link>
            <button type="submit" className="btn-primary">
              <Save size={16} />
              <span>Salvar Alterações</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
