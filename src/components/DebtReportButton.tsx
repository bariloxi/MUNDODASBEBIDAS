'use client';

import React, { useState } from 'react';
import { FileText, Loader2 } from 'lucide-react';
import { getClientPendingSales } from '@/lib/actions';

interface DebtReportButtonProps {
  clientId: number;
  clientName: string;
}

export default function DebtReportButton({ clientId, clientName }: DebtReportButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      const sales = await getClientPendingSales(clientId);
      if (!sales || sales.length === 0) {
        alert('Nenhuma venda pendente para este cliente.');
        return;
      }

      const win = window.open('', '_blank');
      if (win) {
        let allItemsHtml = '';
        sales.forEach((sale) => {
          allItemsHtml += `<div style="margin-bottom:16px;border-bottom:1px solid #eee;padding-bottom:10px;">
            <div style="font-weight:bold;font-size:13px;margin-bottom:6px;">Venda #${sale.id.toString().padStart(4, '0')} - ${new Date(sale.createdAt).toLocaleDateString('pt-BR')}</div>
            ${sale.items
              .map(
                (item) => `
              <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px;">
                <span>${item.quantity}x ${item.product.name} ${item.product.brand || ''} ${item.product.volume || ''}</span>
                <span>R$ ${(item.price * item.quantity).toFixed(2)}</span>
              </div>`
              )
              .join('')}
            <div style="text-align:right;font-weight:bold;font-size:12px;margin-top:4px;">Subtotal: R$ ${sale.total.toFixed(2)}</div>
          </div>`;
        });

        const totalAll = sales.reduce((acc: number, s) => acc + s.total, 0);

        win.document.write(`
          <html>
            <head>
              <title>Pendências - ${clientName}</title>
              <style>
                body { font-family: sans-serif; padding: 32px; color: #111; background: #fff; max-width: 720px; margin: auto; }
                .header { border-bottom: 2px solid #111; padding-bottom: 16px; margin-bottom: 24px; }
                .total { background: #f8fafc; padding: 16px; border: 1px solid #e2e8f0; margin-top: 24px; font-weight: bold; font-size: 18px; display: flex; justify-content: space-between; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1 style="margin:0;font-size:20px;">MUNDO DAS BEBIDAS</h1>
                <p style="margin:4px 0;font-size:13px;color:#555;">Conferência de Pendências: ${clientName}</p>
                <p style="margin:0;font-size:11px;color:#777;">Gerado em ${new Date().toLocaleString('pt-BR')}</p>
              </div>
              ${allItemsHtml}
              <div class="total">
                <span>TOTAL DEVIDO</span>
                <span>R$ ${totalAll.toFixed(2)}</span>
              </div>
              <script>window.onload = () => { window.print(); }</script>
            </body>
          </html>
        `);
        win.document.close();
      }
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      alert('Erro ao gerar relatório.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleGenerateReport}
      disabled={loading}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium transition-colors disabled:opacity-50"
      title="Imprimir pendências"
    >
      {loading ? <Loader2 size={12} className="animate-spin" /> : <FileText size={12} />}
      <span>Recibo</span>
    </button>
  );
}
