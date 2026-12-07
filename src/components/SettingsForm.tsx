'use client';

import React, { useState } from 'react';
import { Store, User as UserIcon, Database, Save, Loader2, Plus, Trash2, Edit, X } from 'lucide-react';
import {
  updateSettings,
  resetOperationalData,
  createUser,
  updateUser,
  deleteUser,
} from '@/lib/actions';
import { cn } from '@/lib/utils';
import { User } from '@prisma/client';

interface SettingsFormProps {
  initialSettings: Record<string, string>;
  initialUsers: User[];
}

const SettingsForm: React.FC<SettingsFormProps> = ({ initialSettings, initialUsers }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'Geral' | 'Usuários' | 'Dados'>('Geral');
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    formData.forEach((value, key) => {
      data[key] = value as string;
    });

    try {
      await updateSettings(data);
      alert('Configurações salvas com sucesso.');
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar configurações.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      if (editingUser) {
        await updateUser(editingUser.id, formData);
      } else {
        await createUser(formData);
      }
      setShowUserModal(false);
      setEditingUser(null);
    } catch {
      alert('Erro ao salvar usuário.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async () => {
    if (!confirm('ATENÇÃO: Isso apagará TODOS os produtos, clientes, vendas e logs. Deseja continuar?')) {
      return;
    }

    setIsLoading(true);
    try {
      const res = await resetOperationalData();
      if (res.success) {
        alert('Dados zerados com sucesso.');
        window.location.reload();
      } else {
        alert('Erro ao zerar dados.');
      }
    } catch (error) {
      console.error(error);
      alert('Erro ao processar limpeza.');
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'Geral' as const, icon: Store, label: 'Geral' },
    { id: 'Usuários' as const, icon: UserIcon, label: 'Usuários' },
    { id: 'Dados' as const, icon: Database, label: 'Zerar Dados' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer',
              activeTab === tab.id
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            )}
          >
            <tab.icon size={15} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="clean-card">
        {activeTab === 'Geral' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">Nome da Loja</label>
                <input
                  required
                  name="storeName"
                  type="text"
                  defaultValue={initialSettings.storeName || 'Mundo das Bebidas'}
                  className="input-clean"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">WhatsApp</label>
                <input
                  name="whatsapp"
                  type="text"
                  defaultValue={initialSettings.whatsapp || ''}
                  className="input-clean"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">E-mail</label>
                <input
                  name="email"
                  type="email"
                  defaultValue={initialSettings.email || ''}
                  className="input-clean"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">Endereço</label>
                <input
                  name="address"
                  type="text"
                  defaultValue={initialSettings.address || ''}
                  className="input-clean"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button type="submit" disabled={isLoading} className="btn-primary">
                {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                <span>Salvar</span>
              </button>
            </div>
          </form>
        )}

        {activeTab === 'Usuários' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-semibold text-slate-900">Usuários com Acesso</h2>
              <button
                onClick={() => {
                  setEditingUser(null);
                  setShowUserModal(true);
                }}
                className="btn-primary !py-1.5 !px-3 text-xs"
              >
                <Plus size={14} />
                Novo Usuário
              </button>
            </div>

            <div className="table-container border border-slate-200">
              <table>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>E-mail</th>
                    <th>Cargo</th>
                    <th className="text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {initialUsers.map((user) => (
                    <tr key={user.id}>
                      <td className="font-medium text-slate-900">{user.name}</td>
                      <td className="text-slate-600">{user.email}</td>
                      <td>
                        <span className="inline-flex px-2 py-0.5 rounded bg-slate-100 text-xs font-medium text-slate-700">
                          {user.role}
                        </span>
                      </td>
                      <td className="text-right space-x-1">
                        <button
                          onClick={() => {
                            setEditingUser(user);
                            setShowUserModal(true);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Remover usuário?')) deleteUser(user.id);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'Dados' && (
          <div className="space-y-4 max-w-md">
            <h2 className="text-sm font-semibold text-slate-900">Zerar Dados Operacionais</h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              Remove todos os produtos, clientes, vendas e registros de atividade, mantendo apenas os usuários de login e categorias.
            </p>
            <button
              type="button"
              onClick={handleReset}
              disabled={isLoading}
              className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Zerando...' : 'Zerar Produtos, Clientes e Vendas'}
            </button>
          </div>
        )}
      </div>

      {showUserModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/30">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center">
              <h3 className="text-base font-bold text-slate-900">
                {editingUser ? 'Editar Usuário' : 'Novo Usuário'}
              </h3>
              <button
                onClick={() => setShowUserModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleUserSubmit} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">Nome</label>
                <input required name="name" defaultValue={editingUser?.name} className="input-clean" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">E-mail</label>
                <input
                  required
                  name="email"
                  type="email"
                  defaultValue={editingUser?.email}
                  className="input-clean"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">
                  Senha {editingUser && '(opcional)'}
                </label>
                <input
                  name="password"
                  type="password"
                  className="input-clean"
                  required={!editingUser}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">Cargo</label>
                <select name="role" defaultValue={editingUser?.role || 'CAIXA'} className="input-clean">
                  <option value="ADMIN">Administrador</option>
                  <option value="GERENTE">Gerente</option>
                  <option value="CAIXA">Operador de Caixa</option>
                </select>
              </div>
              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancelar
                </button>
                <button type="submit" disabled={isLoading} className="btn-primary flex-1">
                  {isLoading ? <Loader2 size={14} className="animate-spin" /> : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsForm;
