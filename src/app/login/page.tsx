'use client';

import React, { useState } from 'react';
import { login } from '@/lib/actions';
import { Lock, Mail, Loader2, ArrowRight } from 'lucide-react';
import Image from 'next/image';

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    try {
      const res = await login(formData);
      if (res.success) {
        window.location.href = '/';
      } else {
        setError(res.error || 'Erro ao autenticar');
      }
    } catch {
      setError('Algo deu errado. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-[400px]">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6 shadow-xs">
          <div className="flex flex-col items-center text-center space-y-3">
            <Image
              src="/logo-disk.jpg"
              alt="Mundo das Bebidas"
              width={72}
              height={72}
              className="rounded-xl border border-slate-200 object-cover"
              priority
            />
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Mundo das Bebidas</h1>
              <p className="text-sm text-slate-500 mt-0.5">Entre com suas credenciais</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-lg text-center">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 block">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  required
                  name="email"
                  type="email"
                  placeholder="seu@email.com"
                  className="input-clean !pl-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 block">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  required
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  className="input-clean !pl-10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary !py-2.5 mt-2"
            >
              {isLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  <span>Entrar</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Mundo das Bebidas &copy; 2026
        </p>
      </div>
    </div>
  );
}
