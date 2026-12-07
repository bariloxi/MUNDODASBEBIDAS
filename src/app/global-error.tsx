'use client';

import React, { useEffect } from 'react';
import { RefreshCcw, AlertTriangle } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('CRITICAL_SYSTEM_ERROR:', error);

    if (error.message.includes('Prisma') || error.message.includes('database')) {
      const timer = setTimeout(() => {
        reset();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, reset]);

  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
            <AlertTriangle size={24} />
          </div>

          <h1 className="text-xl font-bold text-slate-900 mb-2">
            Conexão temporariamente indisponível
          </h1>

          <p className="text-slate-500 text-sm mb-6 leading-relaxed">
            Ocorreu uma instabilidade ao comunicar com o banco de dados. Tente novamente em instantes.
          </p>

          <button
            onClick={() => reset()}
            className="w-full btn-primary !py-2.5"
          >
            <RefreshCcw size={16} />
            <span>Tentar novamente</span>
          </button>

          {process.env.NODE_ENV !== 'production' && (
            <pre className="mt-6 text-left text-xs text-slate-500 bg-slate-50 border border-slate-200 p-3 rounded-lg overflow-auto max-h-32">
              {error.message}
            </pre>
          )}
        </div>
      </body>
    </html>
  );
}
