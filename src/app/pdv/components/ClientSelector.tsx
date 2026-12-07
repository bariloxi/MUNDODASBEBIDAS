'use client';

import React, { useState, useEffect } from 'react';
import { User, Search, Check, ChevronRight, Plus, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getClients, createClientQuick } from '@/lib/actions';

interface Client {
  id: number;
  name: string;
  phone?: string | null;
  address?: string | null;
}

interface ClientSelectorProps {
  selectedClient: Client | null;
  onSelect: (client: Client | null) => void;
}

export function ClientSelector({ selectedClient, onSelect }: ClientSelectorProps) {
  const [showModal, setShowModal] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [search, setSearch] = useState('');
  const [clients, setClients] = useState<Client[]>([]);

  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (showModal) {
      getClients().then((results) => setClients(results as Client[]));
    }
  }, [showModal]);

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone && c.phone.includes(search))
  );

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await createClientQuick({
        name: newName,
        phone: newPhone,
        address: newAddress,
      });

      if (res.success && res.client) {
        onSelect(res.client as Client);
        setShowModal(false);
        setNewName('');
        setNewPhone('');
        setNewAddress('');
        setShowAddForm(false);
      } else {
        setError(res.error || 'Erro ao cadastrar cliente');
      }
    } catch {
      setError('Algo deu errado. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="w-full bg-white border border-slate-200 hover:border-slate-400 rounded-xl p-3.5 flex items-center justify-between text-left transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={cn(
              'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
              selectedClient ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500'
            )}
          >
            <User size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-500">Cliente</p>
            <p className="text-sm font-semibold text-slate-900 truncate">
              {selectedClient?.name || 'Consumidor de Balcão'}
            </p>
          </div>
        </div>
        <ChevronRight size={16} className="text-slate-400 shrink-0" />
      </button>

      {showModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/30">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center">
              <h3 className="text-base font-bold text-slate-900">
                {showAddForm ? 'Novo Cliente' : 'Selecionar Cliente'}
              </h3>
              <div className="flex items-center gap-2">
                {!showAddForm && (
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="btn-secondary !py-1.5 !px-3 text-xs"
                  >
                    <Plus size={14} />
                    Novo
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowModal(false);
                    setShowAddForm(false);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
              {showAddForm ? (
                <form onSubmit={handleQuickAdd} className="space-y-4">
                  {error && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-lg">
                      {error}
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700 block">Nome *</label>
                    <input
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Ex: João da Silva"
                      autoFocus
                      className="input-clean"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-700 block">Telefone</label>
                      <input
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        placeholder="(00) 00000-0000"
                        className="input-clean"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-700 block">Endereço</label>
                      <input
                        value={newAddress}
                        onChange={(e) => setNewAddress(e.target.value)}
                        placeholder="Rua, bairro..."
                        className="input-clean"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="btn-secondary flex-1"
                    >
                      Voltar
                    </button>
                    <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
                      {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Salvar'}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      placeholder="Buscar por nome ou telefone..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      autoFocus
                      className="input-clean !pl-9"
                    />
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        onSelect(null);
                        setShowModal(false);
                      }}
                      className={cn(
                        'w-full p-3 rounded-xl border text-left flex items-center justify-between transition-colors',
                        !selectedClient
                          ? 'border-slate-900 bg-slate-50'
                          : 'border-slate-200 hover:bg-slate-50'
                      )}
                    >
                      <div>
                        <p className="font-semibold text-sm text-slate-900">Consumidor de Balcão</p>
                        <p className="text-xs text-slate-500">Venda rápida sem cadastro</p>
                      </div>
                      {!selectedClient && <Check size={16} className="text-slate-900" />}
                    </button>

                    {filteredClients.map((client) => (
                      <button
                        key={client.id}
                        onClick={() => {
                          onSelect(client);
                          setShowModal(false);
                        }}
                        className={cn(
                          'w-full p-3 rounded-xl border text-left flex items-center justify-between transition-colors',
                          selectedClient?.id === client.id
                            ? 'border-slate-900 bg-slate-50'
                            : 'border-slate-200 hover:bg-slate-50'
                        )}
                      >
                        <div>
                          <p className="font-semibold text-sm text-slate-900">{client.name}</p>
                          {client.phone && (
                            <p className="text-xs text-slate-500">{client.phone}</p>
                          )}
                        </div>
                        {selectedClient?.id === client.id && (
                          <Check size={16} className="text-slate-900" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
