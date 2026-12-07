import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import { getClient, updateClient } from '@/lib/actions';
import { redirect } from 'next/navigation';

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const clientId = parseInt(id);
  const client = await getClient(clientId);

  if (!client) {
    redirect('/clients');
  }

  const updateClientWithId = updateClient.bind(null, clientId);

  return (
    <div className="max-w-2xl space-y-6">
      <header className="flex items-center gap-3">
        <Link
          href="/clients"
          className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Editar Cliente</h1>
          <p className="text-sm text-slate-500">Atualize os dados do cliente.</p>
        </div>
      </header>

      <div className="clean-card">
        <form action={updateClientWithId} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 block">Nome completo *</label>
            <input
              required
              name="name"
              type="text"
              defaultValue={client.name}
              className="input-clean"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 block">Telefone / WhatsApp</label>
            <input
              name="phone"
              type="text"
              defaultValue={client.phone || ''}
              placeholder="(00) 00000-0000"
              className="input-clean"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 block">Endereço</label>
            <textarea
              name="address"
              rows={3}
              defaultValue={client.address || ''}
              className="input-clean resize-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <Link href="/clients" className="btn-secondary">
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
