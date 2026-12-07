'use client';

import React, { useState } from 'react';
import { XCircle, Loader2 } from 'lucide-react';
import { cancelSale } from '@/lib/actions';
import { cn } from '@/lib/utils';

interface CancelSaleActionProps {
  saleId: number;
  status: string;
  className?: string;
  showText?: boolean;
}

export default function CancelSaleAction({
  saleId,
  status = 'CONCLUIDA',
  className,
  showText = true,
}: CancelSaleActionProps) {
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  if (status === 'CANCELADA') {
    return (
      <div className={cn('inline-flex items-center gap-1.5 text-xs font-medium text-red-600', className)}>
        <XCircle size={14} />
        {showText && <span>Cancelada</span>}
      </div>
    );
  }

  const handleCancel = async () => {
    setLoading(true);
    try {
      const res = await cancelSale(saleId);
      if (res.success) {
        setShowConfirm(false);
      } else {
        alert(res.error || 'Erro ao cancelar venda');
      }
    } catch (error) {
      console.error('Error in handleCancel:', error);
      alert('Erro inesperado ao cancelar venda');
    } finally {
      setLoading(false);
    }
  };

  if (showConfirm) {
    return (
      <div className={cn('inline-flex items-center gap-1.5 p-1 bg-red-50 border border-red-200 rounded-lg', className)}>
        <span className="px-2 text-xs font-medium text-red-700">Cancelar?</span>
        <button
          onClick={handleCancel}
          disabled={loading}
          className="px-2.5 py-1 rounded-md bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-50"
        >
          {loading ? <Loader2 size={12} className="animate-spin" /> : 'Sim'}
        </button>
        <button
          onClick={() => setShowConfirm(false)}
          disabled={loading}
          className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-50"
        >
          Não
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors text-xs font-medium',
        className
      )}
    >
      <XCircle size={14} />
      {showText && 'Cancelar Venda'}
    </button>
  );
}
