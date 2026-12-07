import React from 'react';
import Link from 'next/link';
import { UserPlus, Phone, MapPin, Users } from 'lucide-react';
import SearchInput from '@/components/SearchInput';
import ClientActions from '@/components/ClientActions';
import DebtManager from '@/components/DebtManager';
import DebtReportButton from '@/components/DebtReportButton';
import { prisma } from '@/lib/prisma';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const clients = await prisma.client.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { phone: { contains: q } },
          ],
        }
      : {},
    orderBy: { name: 'asc' },
    include: {
      sales: {
        where: { status: 'AGUARDANDO_PAGAMENTO' },
        select: { total: true, dueDate: true },
        orderBy: { dueDate: 'asc' },
      },
      _count: {
        select: { sales: true },
      },
    },
  });

  return (
    <div className="space-y-6 max-w-6xl">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Clientes</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Gerencie cadastros e acompanhe vendas a receber.
          </p>
        </div>
        <Link href="/clients/new" className="btn-primary w-fit">
          <UserPlus size={16} />
          <span>Novo Cliente</span>
        </Link>
      </header>

      <div className="clean-card !p-0 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SearchInput
            placeholder="Buscar por nome ou telefone..."
            className="w-full sm:max-w-sm"
          />
          <span className="text-xs text-slate-500 font-medium">
            {clients.length} {clients.length === 1 ? 'cliente' : 'clientes'}
          </span>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Contato</th>
                <th>Endereço</th>
                <th className="text-center">Compras</th>
                <th className="text-center">Pendência</th>
                <th className="text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Users size={32} strokeWidth={1.5} />
                      <p className="text-sm font-medium">Nenhum cliente cadastrado</p>
                      <p className="text-xs">Adicione clientes para acompanhar vendas a prazo.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                clients.map((client) => {
                  const pendingSales = client.sales || [];
                  const totalDebt = pendingSales.reduce((acc, sale) => acc + sale.total, 0);
                  const nextDue = pendingSales.length > 0 ? pendingSales[0].dueDate : null;

                  return (
                    <tr key={client.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-semibold text-xs shrink-0">
                            {client.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{client.name}</p>
                            <p className="text-xs text-slate-400">#{client.id}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5 text-slate-600 text-xs">
                          <Phone size={13} className="text-slate-400" />
                          <span>{client.phone || 'Não informado'}</span>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5 text-slate-500 text-xs max-w-[200px] truncate">
                          <MapPin size={13} className="text-slate-400 shrink-0" />
                          <span className="truncate">{client.address || 'Não informado'}</span>
                        </div>
                      </td>
                      <td className="text-center">
                        <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-xs font-medium text-slate-700">
                          {client._count?.sales || 0}
                        </span>
                      </td>
                      <td className="text-center">
                        {totalDebt === 0 ? (
                          <span className="text-xs text-emerald-600 font-medium">Em dia</span>
                        ) : (
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-sm font-bold text-red-600">
                              R$ {totalDebt.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                            {nextDue && (
                              <span
                                className={cn(
                                  'text-[11px] font-medium px-1.5 py-0.5 rounded',
                                  new Date(nextDue) < new Date()
                                    ? 'bg-red-50 text-red-700'
                                    : 'bg-amber-50 text-amber-700'
                                )}
                              >
                                Vence {new Date(nextDue).toLocaleDateString('pt-BR')}
                              </span>
                            )}
                            <div className="flex items-center gap-1.5 mt-1">
                              <DebtManager
                                clientId={client.id}
                                clientName={client.name}
                                totalDebt={totalDebt}
                              />
                              <DebtReportButton clientId={client.id} clientName={client.name} />
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="text-right">
                        <ClientActions clientId={client.id} clientName={client.name} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
