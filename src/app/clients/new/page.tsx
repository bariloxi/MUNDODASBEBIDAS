import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import { createClient } from '@/lib/actions';

export default function NewClientPage() {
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
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Novo Cliente</h1>
          <p className="text-sm text-slate-500">Cadastre um cliente para vendas e controle a prazo.</p>
        </div>
      </header>

      <div className="clean-card">
        <form action={createClient} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700 block">Nome completo *</label>
              <input
                name="name"
                type="text"
                required
                placeholder="Ex: João da Silva"
                className="input-clean"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700 block">Telefone / WhatsApp</label>
              <input
                name="phone"
                type="text"
                placeholder="(00) 00000-0000"
                className="input-clean"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 block">Endereço</label>
            <textarea
              name="address"
              placeholder="Rua, número, bairro..."
              rows={3}
              className="input-clean resize-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <Link href="/clients" className="btn-secondary">
              Cancelar
            </Link>
            <button type="submit" className="btn-primary">
              <Save size={16} />
              <span>Salvar Cliente</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
