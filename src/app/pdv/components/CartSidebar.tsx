'use client';

import React from 'react';
import { ShoppingCart, Trash2, Plus, Minus, CheckCircle2 } from 'lucide-react';
import { CartItem } from '@/hooks/useCart';
import CancelSaleAction from '@/components/CancelSaleAction';

interface CartSidebarProps {
  items: CartItem[];
  onUpdateQuantity: (id: number, delta: number) => void;
  onRemove: (id: number) => void;
  isSuccess: boolean;
  lastSaleId: number | null;
  onNewSale: () => void;
}

export function CartSidebar({
  items,
  onUpdateQuantity,
  onRemove,
  isSuccess,
  lastSaleId,
  onNewSale,
}: CartSidebarProps) {
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingCart size={18} className="text-slate-700" />
          <h2 className="font-semibold text-sm text-slate-900">Carrinho</h2>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-xs font-medium text-slate-600">
          {totalItems} {totalItems === 1 ? 'item' : 'itens'}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar">
        {isSuccess ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-8">
            <div className="p-3 rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={40} />
            </div>
            <div>
              <p className="font-bold text-base text-slate-900">Venda concluída!</p>
              <p className="text-xs text-slate-500 mt-0.5">Estoque atualizado automaticamente.</p>
            </div>
            <div className="flex flex-col items-center gap-2 pt-2">
              <button onClick={onNewSale} className="btn-primary text-xs">
                Nova Venda
              </button>
              {lastSaleId && (
                <CancelSaleAction saleId={lastSaleId} status="CONCLUIDA" showText={true} />
              )}
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2 py-8">
            <ShoppingCart size={32} strokeWidth={1.5} />
            <p className="text-xs font-medium">Carrinho vazio</p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-sm text-slate-900 truncate">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    R$ {item.sellPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} un
                  </p>
                </div>
                <button
                  onClick={() => onRemove(item.id)}
                  className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                  aria-label="Remover item"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="inline-flex items-center bg-white border border-slate-200 rounded-md h-7">
                  <button
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    className="px-2 h-full text-slate-500 hover:text-slate-900"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="text-xs font-semibold px-2 text-slate-900">{item.quantity}</span>
                  <button
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    className="px-2 h-full text-slate-500 hover:text-slate-900"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  R$ {(item.sellPrice * item.quantity).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
