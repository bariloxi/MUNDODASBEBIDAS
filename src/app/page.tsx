import React from 'react';
import {
  TrendingUp,
  Users,
  Package,
  ShoppingCart,
  AlertCircle,
  ChevronRight,
  ClipboardList,
} from 'lucide-react';
import { cn, formatDateTime, formatFullDate } from '@/lib/utils';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

async function getDashboardData() {
  try {
    const [salesAgg, productCount, clientCount, lowStockCount, recentSales] = await Promise.all([
      prisma.sale.aggregate({
        where: { status: { not: 'CANCELADA' } },
        _sum: { total: true },
        _count: { id: true },
      }),
      prisma.product.count(),
      prisma.client.count(),
      prisma.product.count({ where: { stock: { lte: 5 } } }),
      prisma.sale.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { client: true },
      }),
    ]);

    return {
      totalRevenue: salesAgg._sum.total ?? 0,
      totalSalesCount: salesAgg._count.id ?? 0,
      productCount,
      clientCount,
      lowStockCount,
      recentSales,
      error: null,
    };
  } catch (error) {
    console.error('DASHBOARD DATA ERROR:', error);
    return {
      totalRevenue: 0,
      totalSalesCount: 0,
      productCount: 0,
      clientCount: 0,
      lowStockCount: 0,
      recentSales: [],
      error: 'Erro de conexão com o banco de dados',
    };
  }
}

export default async function Dashboard() {
  const data = await getDashboardData();

  const stats = [
    {
      label: 'Receita Total',
      value: `R$ ${data.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      sub: `${data.totalSalesCount} venda(s) válidas`,
      icon: TrendingUp,
    },
    {
      label: 'Produtos',
      value: data.productCount.toString(),
      sub: data.lowStockCount > 0 ? `${data.lowStockCount} com estoque baixo` : 'Estoque em dia',
      icon: Package,
    },
    {
      label: 'Clientes',
      value: data.clientCount.toString(),
      sub: 'Cadastrados na base',
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      {data.error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-sm font-medium rounded-xl flex items-center gap-2.5">
          <AlertCircle size={18} />
          <span>{data.error}</span>
        </div>
      )}

      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Resumo</h1>
          <p className="text-sm text-slate-500 mt-0.5 capitalize">
            {formatFullDate(new Date().toISOString())}
          </p>
        </div>
        <Link href="/pdv" className="btn-primary w-fit">
          <ShoppingCart size={16} />
          <span>Abrir PDV</span>
        </Link>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="clean-card flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900 tracking-tight">{stat.value}</p>
              <p className="text-xs text-slate-400">{stat.sub}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-100 text-slate-700">
              <stat.icon size={18} />
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Sales */}
        <div className="lg:col-span-2 clean-card !p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Últimas Vendas</h2>
            <Link href="/pdv" className="text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1">
              Nova venda <ChevronRight size={14} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Cliente</th>
                  <th>Status</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.recentSales.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-sm text-slate-400">
                      Nenhuma venda registrada ainda.
                    </td>
                  </tr>
                ) : (
                  data.recentSales.map((sale) => (
                    <tr key={sale.id}>
                      <td>
                        <p className="font-medium text-slate-900">#{sale.id.toString().padStart(4, '0')}</p>
                        <p className="text-xs text-slate-400">{formatDateTime(sale.createdAt.toISOString())}</p>
                      </td>
                      <td className="text-slate-700">
                        {sale.client?.name || 'Consumidor de Balcão'}
                      </td>
                      <td>
                        <span
                          className={cn(
                            'inline-flex px-2 py-0.5 rounded-md text-xs font-medium border',
                            sale.status === 'CONCLUIDA' && 'bg-emerald-50 text-emerald-700 border-emerald-200',
                            sale.status === 'CANCELADA' && 'bg-red-50 text-red-700 border-red-200',
                            sale.status === 'AGUARDANDO_PAGAMENTO' && 'bg-amber-50 text-amber-700 border-amber-200'
                          )}
                        >
                          {sale.status === 'AGUARDANDO_PAGAMENTO'
                            ? 'A receber'
                            : sale.status === 'CANCELADA'
                            ? 'Cancelada'
                            : 'Concluída'}
                        </span>
                      </td>
                      <td className="text-right font-semibold text-slate-900">
                        R$ {sale.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-3">
          <div className="clean-card space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Acesso Rápido</h2>
            <div className="space-y-2">
              {[
                { href: '/pdv', icon: ShoppingCart, title: 'PDV / Caixa', desc: 'Registrar nova venda' },
                { href: '/products', icon: Package, title: 'Produtos', desc: 'Cadastrar e editar itens' },
                { href: '/inventory', icon: ClipboardList, title: 'Estoque', desc: 'Ajustar quantidades' },
                { href: '/clients', icon: Users, title: 'Clientes', desc: 'Cadastros e pendências' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
                      <link.icon size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 leading-tight">{link.title}</p>
                      <p className="text-xs text-slate-500">{link.desc}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-slate-400" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
