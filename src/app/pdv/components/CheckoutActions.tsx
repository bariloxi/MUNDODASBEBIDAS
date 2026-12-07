'use client';

import React from 'react';
import { Banknote, QrCode, CreditCard, Clock, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CheckoutActionsProps {
  subtotal: number;
  total: number;
  discount: number;
  surcharge: number;
  setDiscount: (val: number) => void;
  setSurcharge: (val: number) => void;
  paymentMethod: string;
  setPaymentMethod: (val: string) => void;
  amountReceived: number | string;
  setAmountReceived: (val: number | string) => void;
  dueDate: string;
  setDueDate: (val: string) => void;
  isLoading: boolean;
  onFinalize: () => void;
  isDisabled: boolean;
}

export function CheckoutActions({
  subtotal,
  total,
  discount,
  surcharge,
  setDiscount,
  setSurcharge,
  paymentMethod,
  setPaymentMethod,
  amountReceived,
  setAmountReceived,
  dueDate,
  setDueDate,
  isLoading,
  onFinalize,
  isDisabled,
}: CheckoutActionsProps) {
  const change = typeof amountReceived === 'number' ? Math.max(0, amountReceived - total) : 0;

  const paymentMethods = [
    { id: 'DINHEIRO', icon: Banknote, label: 'Dinheiro' },
    { id: 'PIX', icon: QrCode, label: 'Pix' },
    { id: 'CARTAO', icon: CreditCard, label: 'Cartão' },
    { id: 'RECEBER_DEPOIS', icon: Clock, label: 'A Prazo' },
  ];

  return (
    <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3.5">
      <div className="flex justify-between items-center text-xs text-slate-500">
        <span>Subtotal</span>
        <span className="font-medium text-slate-700">
          R$ {subtotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="text-[11px] font-medium text-slate-500 block mb-1">Desconto (R$)</label>
          <input
            type="number"
            value={discount || ''}
            onChange={(e) => setDiscount(Number(e.target.value))}
            placeholder="0,00"
            className="input-clean !py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="text-[11px] font-medium text-slate-500 block mb-1">Acréscimo (R$)</label>
          <input
            type="number"
            value={surcharge || ''}
            onChange={(e) => setSurcharge(Number(e.target.value))}
            placeholder="0,00"
            className="input-clean !py-1.5 text-sm"
          />
        </div>
      </div>

      <div className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-white border border-slate-200">
        <span className="text-xs font-semibold text-slate-500 uppercase">Total</span>
        <span className="text-xl font-bold text-slate-900">
          R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {paymentMethods.map((method) => (
          <button
            key={method.id}
            onClick={() => setPaymentMethod(method.id)}
            className={cn(
              'flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer',
              paymentMethod === method.id
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            )}
          >
            <method.icon size={15} />
            <span className="text-[11px]">{method.label}</span>
          </button>
        ))}
      </div>

      {paymentMethod === 'DINHEIRO' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
            <span className="text-xs font-medium text-slate-600">Valor recebido</span>
            <input
              type="number"
              value={amountReceived}
              onChange={(e) => setAmountReceived(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="0,00"
              className="w-24 text-right outline-none text-sm font-bold text-slate-900"
            />
          </div>
          {typeof amountReceived === 'number' && amountReceived > total && (
            <div className="flex justify-between items-center px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs">
              <span className="font-medium text-emerald-700">Troco</span>
              <span className="font-bold text-emerald-800">
                R$ {change.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          )}
        </div>
      )}

      {paymentMethod === 'RECEBER_DEPOIS' && (
        <div>
          <label className="text-[11px] font-medium text-slate-500 block mb-1">
            Data de vencimento
          </label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="input-clean !py-1.5 text-sm"
          />
        </div>
      )}

      <button
        onClick={onFinalize}
        disabled={isDisabled || isLoading}
        className="w-full btn-primary !py-2.5"
      >
        {isLoading && <Loader2 size={16} className="animate-spin" />}
        <span>Finalizar Venda (F9)</span>
      </button>
    </div>
  );
}
