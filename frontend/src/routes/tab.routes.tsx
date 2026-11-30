import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout, type ModuloAtivo } from '../layouts/MainLayout';
import { DashboardPage } from '../pages/DashboardPage';

export function TabRoutes() {
  const { user, logout } = useAuth();
  const [modulo, setModulo] = useState<ModuloAtivo>('dashboard');

  return (
    <MainLayout
      moduloAtual={modulo}
      onSelecionarModulo={setModulo}
      usuario={user}
      onLogout={logout}
    >
      {modulo === 'dashboard' && <DashboardPage onNavegar={setModulo} />}
      {modulo !== 'dashboard' && (
        <div className="max-w-4xl mx-auto rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-100">
          <h1 className="text-xl font-semibold capitalize mb-2">{modulo}</h1>
          <p className="text-sm text-slate-400">
            Módulo {modulo} conectado ao ambiente BAG &amp; Herbário.
          </p>
        </div>
      )}
    </MainLayout>
  );
}