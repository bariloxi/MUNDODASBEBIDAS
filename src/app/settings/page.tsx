import { getSettings, getUsers } from '@/lib/actions';
import SettingsForm from '@/components/SettingsForm';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const [settings, users] = await Promise.all([getSettings(), getUsers()]);

  return (
    <div className="space-y-6 max-w-4xl">
      <header>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Ajustes</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Configurações básicas da loja, usuários de acesso e limpeza de dados.
        </p>
      </header>

      <SettingsForm initialSettings={settings} initialUsers={users} />
    </div>
  );
}
