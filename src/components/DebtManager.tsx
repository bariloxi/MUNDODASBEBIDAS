'use client';

import React, { useState } from 'react';
import {
  Banknote,
  X,
  CheckCircle2,
  Calendar,
  Loader2,
  ChevronRight,
  ChevronDown,
  Printer,
} from 'lucide-react';
import { getClientPendingSales, updateSaleStatus } from '@/lib/actions';
import { cn } from '@/lib/utils';

interface Sale {
  id: number;
  total: number;
  createdAt: Date;
  dueDate: Date | null;
  items: {
    id: number;
    quantity: number;
    price: number;
    product: {
      name: string;
      volume?: string | null;
    };
  }[];
}

interface DebtManagerProps {
  clientId: number;
  clientName: string;
  totalDebt: number;
}

const DebtManager: React.FC<DebtManagerProps> = ({ clientId, clientName, totalDebt }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [expandedSaleId, setExpandedSaleId] = useState<number | null>(null);

  const handleOpen = async () => {
    setIsOpen(true);
    setIsLoading(true);
    try {
      const data = await getClientPendingSales(clientId);
      setSales(data as Sale[]);
    } catch (error) {
      console.error('Erro ao buscar débitos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsPaid = async (saleId: number) => {
    setProcessingId(saleId);
    try {
      await updateSaleStatus(saleId, 'CONCLUIDA');
      setSales((prev) => prev.filter((s) => s.id !== saleId));
    } catch {
      alert('Erro ao atualizar pagamento.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleMarkAllAsPaid = async () => {
    if (!confirm('Marcar todos os débitos deste cliente como pagos?')) return;

    setIsLoading(true);
    try {
      for (const sale of sales) {
        await updateSaleStatus(sale.id, 'CONCLUIDA');
      }
      setSales([]);
      setTimeout(() => setIsOpen(false), 600);
    } catch {
      alert('Erro ao processar pagamentos.');
    } finally {
      setIsLoading(false);
    }
  };

  if (totalDebt === 0) return null;

  return (
    <>
      <button
        onClick={handleOpen}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-medium transition-colors"
      >
        <Banknote size={12} />
        <span>Receber</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/30">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-xl overflow-hidden flex flex-col max-h-[85vh] text-left">
            <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900">Recebimento de Contas</h3>
                <p className="text-xs text-slate-500">{clientName}</p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-10 gap-2 text-slate-400">
                  <Loader2 size={24} className="animate-spin" />
                  <p className="text-xs">Carregando...</p>
                </div>
              ) : sales.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 gap-2 text-emerald-600">
                  <CheckCircle2 size={36} />
                  <p className="text-sm font-semibold text-slate-900">Tudo quitado!</p>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">
                      {sales.length} pendente(s)
                    </span>
                    <button
                      onClick={handleMarkAllAsPaid}
                      className="text-emerald-700 font-semibold hover:underline"
                    >
                      Quitar tudo
                    </button>
                  </div>

                  {sales.map((sale) => (
                    <div
                      key={sale.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSaleId(expandedSaleId === sale.id ? null : sale.id)
                          }
                          className="flex items-center gap-2.5 text-left flex-1"
                        >
                          <span className="text-slate-400">
                            {expandedSaleId === sale.id ? (
                              <ChevronDown size={16} />
                            ) : (
                              <ChevronRight size={16} />
                            )}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              R$ {sale.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              <span className="text-xs font-normal text-slate-400 ml-1.5">
                                #{sale.id}
                              </span>
                            </p>
                            <div className="flex items-center gap-2 text-[11px] text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <Calendar size={11} />
                                {new Date(sale.createdAt).toLocaleDateString('pt-BR')}
                              </span>
                              {sale.dueDate && (
                                <span
                                  className={cn(
                                    new Date(sale.dueDate) < new Date()
                                      ? 'text-red-600 font-medium'
                                      : 'text-amber-600'
                                  )}
                                >
                                  • Vence {new Date(sale.dueDate).toLocaleDateString('pt-BR')}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              const win = window.open('', '_blank');
                              if (win) {
                                const itemsHtml = sale.items
                                  .map(
                                    (item) => `
                                    <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
                                      <span>${item.quantity}x ${item.product.name} ${item.product.volume || ''}</span>
                                      <span>R$ ${(item.price * item.quantity).toFixed(2)}</span>
                                    </div>`
                                  )
                                  .join('');

                                win.document.write(`
                                  <html><head><title>Recibo #${sale.id}</title>
                                  <style>body{font-family:monospace;padding:20px;width:300px;color:#111;}</style></head>
                                  <body>
                                    <h3 style="margin:0">MUNDO DAS BEBIDAS</h3>
                                    <p style="font-size:12px">Recibo de Venda #${sale.id}<br/>Cliente: ${clientName}</p>
                                    <hr/>${itemsHtml}<hr/>
                                    <p style="font-weight:bold;display:flex;justify-content:space-between">
                                      <span>TOTAL</span><span>R$ ${sale.total.toFixed(2)}</span>
                                    </p>
                                    <script>window.onload=()=>{window.print();window.close();}</script>
                                  </body></html>
                                `);
                                win.document.close();
                              }
                            }}
                            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                            title="Imprimir"
                          >
                            <Printer size={14} />
                          </button>
                          <button
                            onClick={() => handleMarkAsPaid(sale.id)}
                            disabled={processingId === sale.id}
                            className="p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                            title="Marcar como pago"
                          >
                            {processingId === sale.id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <CheckCircle2 size={14} />
                            )}
                          </button>
                        </div>
                      </div>

                      {expandedSaleId === sale.id && (
                        <div className="pt-2 border-t border-slate-200 space-y-1">
                          {sale.items.map((item) => (
                            <div key={item.id} className="flex justify-between text-xs text-slate-600">
                              <span>
                                {item.quantity}x {item.product.name}
                              </span>
                              <span className="font-medium text-slate-900">
                                R$ {(item.price * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>

            {!isLoading && sales.length > 0 && (
              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
                <div>
                  <p className="text-xs text-slate-500">Total devido</p>
                  <p className="text-lg font-bold text-slate-900">
                    R${' '}
                    {sales
                      .reduce((acc, s) => acc + s.total, 0)
                      .toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <button onClick={() => setIsOpen(false)} className="btn-secondary">
                  Fechar
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default DebtManager;
