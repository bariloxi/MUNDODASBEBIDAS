'use client';

import React, { useState, useEffect } from 'react';
import { Search, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { searchProducts } from '@/lib/actions';
import { useDebounce } from '@/hooks/useDebounce';
import { Product } from '@/hooks/useCart';

interface ProductGridProps {
  onAddToCart: (product: Product) => void;
}

export function ProductGrid({ onAddToCart }: ProductGridProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const debouncedSearch = useDebounce(searchTerm, 250);

  useEffect(() => {
    const fetchProducts = async () => {
      const results = await searchProducts(debouncedSearch);
      setProducts(results as Product[]);
    };
    fetchProducts();
  }, [debouncedSearch]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault();
        document.getElementById('product-search')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex-1 flex flex-col gap-4 min-h-0">
      <header>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">PDV / Caixa</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Selecione os produtos para adicionar ao pedido.
        </p>
      </header>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          id="product-search"
          type="text"
          placeholder="Buscar por nome, marca ou código de barras (F1)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-clean !pl-10 !py-3"
        />
      </div>

      <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 content-start pr-1 custom-scrollbar">
        {products.map((product) => (
          <button
            key={product.id}
            disabled={product.stock <= 0}
            onClick={() => onAddToCart(product)}
            className={cn(
              'bg-white border border-slate-200 rounded-xl p-3.5 text-left transition-colors flex flex-col justify-between min-h-[118px] cursor-pointer',
              'hover:border-slate-900',
              product.stock <= 0 && 'opacity-40 cursor-not-allowed'
            )}
          >
            <div>
              {product.brand && (
                <span className="text-[11px] font-medium text-slate-400 block truncate">
                  {product.brand}
                </span>
              )}
              <h3 className="font-semibold text-sm text-slate-900 leading-snug line-clamp-2 mt-0.5">
                {product.name}
              </h3>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-slate-900">
                R$ {product.sellPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
              <span
                className={cn(
                  'px-1.5 py-0.5 rounded text-[11px] font-medium',
                  product.stock <= 5
                    ? 'bg-red-50 text-red-700'
                    : 'bg-emerald-50 text-emerald-700'
                )}
              >
                {product.stock} un
              </span>
            </div>
          </button>
        ))}

        {products.length === 0 && (
          <div className="col-span-full py-16 text-center text-slate-400 flex flex-col items-center gap-2">
            <Package size={32} strokeWidth={1.5} />
            <p className="text-sm font-medium">
              {searchTerm ? 'Nenhum produto encontrado.' : 'Nenhum produto com estoque disponível.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
