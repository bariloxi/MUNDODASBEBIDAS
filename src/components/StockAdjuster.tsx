'use client';

import React, { useState } from 'react';
import { Minus, Plus, Check, Loader2 } from 'lucide-react';
import { updateStock } from '@/lib/actions';

interface StockAdjusterProps {
  productId: number;
  initialStock: number;
}

const StockAdjuster: React.FC<StockAdjusterProps> = ({ productId, initialStock }) => {
  const [stock, setStock] = useState(initialStock);
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdate = async () => {
    setIsLoading(true);
    try {
      const result = await updateStock(productId, stock);
      if (!result.success) {
        alert(result.error);
      }
    } catch {
      alert('Erro ao atualizar estoque.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center bg-white border border-slate-200 rounded-lg overflow-hidden h-8">
        <button
          onClick={() => setStock(Math.max(0, stock - 1))}
          className="px-2 h-full hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors"
          aria-label="Diminuir estoque"
        >
          <Minus size={13} />
        </button>
        <input
          type="number"
          value={stock}
          onChange={(e) => setStock(Math.max(0, parseInt(e.target.value) || 0))}
          className="w-11 text-center bg-transparent border-none outline-none text-xs font-semibold text-slate-900"
        />
        <button
          onClick={() => setStock(stock + 1)}
          className="px-2 h-full hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors"
          aria-label="Aumentar estoque"
        >
          <Plus size={13} />
        </button>
      </div>
      <button
        onClick={handleUpdate}
        disabled={isLoading || stock === initialStock}
        className="h-8 w-8 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center"
        title="Salvar estoque"
      >
        {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
      </button>
    </div>
  );
};

export default StockAdjuster;
