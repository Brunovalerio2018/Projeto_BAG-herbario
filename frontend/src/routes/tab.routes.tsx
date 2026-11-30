import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import HomeServidorPage from '../pages/HomeServidorPage';
import { ModuloPage } from '../pages/ModuloPage';
import { UsuariosPage } from '../pages/UsuariosPage';
import { usuariosService } from '../services/usuarios.service';
import type { ModuloAtivo, UsuarioAutenticado } from '../types/herbario';

export function TabRoutes() {
  const { user, logout } = useAuth();
  const [modulo, setModulo] = useState<ModuloAtivo>('dashboard');
  const [termoBusca, setTermoBusca] = useState('');
  const [usuarioAtual, setUsuarioAtual] = useState<UsuarioAutenticado | null>(
    (user as UsuarioAutenticado | null) ?? null,
  );

  useEffect(() => {
    let ativo = true;

    if (user) {
      setUsuarioAtual(user as UsuarioAutenticado);
    }

    usuariosService
      .me()
      .then((dados: UsuarioAutenticado) => {
        if (ativo && dados) {
          setUsuarioAtual(dados);
        }
      })
      .catch(() => {
        if (ativo) {
          setUsuarioAtual((user as UsuarioAutenticado | null) ?? null);
        }
      });

    return () => {
      ativo = false;
    };
  }, [user]);

  const exibeGestaoUsuarios =
    modulo === 'configuracoes' || modulo === 'pesquisadores';

  return (
    <MainLayout
      moduloAtual={modulo}
      onSelecionarModulo={setModulo}
      usuario={usuarioAtual}
      onLogout={logout}
      termoBusca={termoBusca}
      onChangeBusca={setTermoBusca}
    >
      {modulo === 'dashboard' && <HomeServidorPage onNavegar={setModulo} />}

      {exibeGestaoUsuarios && <UsuariosPage />}

      {modulo !== 'dashboard' && !exibeGestaoUsuarios && (
        <ModuloPage
          modulo={modulo}
          onVoltarDashboard={() => setModulo('dashboard')}
          onIrParaUsuarios={() => setModulo('configuracoes')}
        />
      )}
    </MainLayout>
  );
}

export default TabRoutes;