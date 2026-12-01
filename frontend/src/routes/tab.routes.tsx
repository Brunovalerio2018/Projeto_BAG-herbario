import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import HomeServidorPage from '../pages/HomeServidorPage';
import { ModuloPage } from '../pages/ModuloPage';
import { PerfilUsuarioPage } from '../pages/PerfilUsuarioPage';
import { UsuariosPage } from '../pages/UsuariosPage';
import {
  anexarAvatarVinculadoAoId,
  type UsuarioComAvatar,
  usuariosService,
} from '../services/usuarios.service';
import type { ModuloAtivo } from '../types/herbario';

type RotaInterna = ModuloAtivo | 'perfil';

export function TabRoutes() {
  const { user, logout } = useAuth();
  const [rotaAtual, setRotaAtual] = useState<RotaInterna>('dashboard');
  const [termoBusca, setTermoBusca] = useState('');
  const [usuarioAtual, setUsuarioAtual] = useState<UsuarioComAvatar | null>(() =>
    anexarAvatarVinculadoAoId((user as UsuarioComAvatar | null) ?? null),
  );

  useEffect(() => {
    let ativo = true;
    const baseUser = (user as UsuarioComAvatar | null) ?? null;

    if (!baseUser) {
      setUsuarioAtual(null);
      setRotaAtual('dashboard');
      return;
    }

    setUsuarioAtual((anterior) =>
      anexarAvatarVinculadoAoId({
        ...(anterior ?? {}),
        ...baseUser,
      }),
    );

    usuariosService
      .me()
      .then((dados) => {
        if (!ativo || !dados) return;
        setUsuarioAtual((anterior) =>
          anexarAvatarVinculadoAoId({
            ...(anterior ?? {}),
            ...dados,
            avatarUrl: anterior?.avatarUrl || dados.avatarUrl,
          }),
        );
      })
      .catch(() => {
        if (!ativo) return;
        setUsuarioAtual((anterior) =>
          anexarAvatarVinculadoAoId({
            ...(anterior ?? {}),
            ...baseUser,
            avatarUrl: anterior?.avatarUrl || baseUser.avatarUrl,
          }),
        );
      });

    return () => {
      ativo = false;
    };
  }, [user]);

  const handleAtualizarUsuario = useCallback((atualizado: UsuarioComAvatar) => {
    setUsuarioAtual((anterior) =>
      anexarAvatarVinculadoAoId({
        ...(anterior ?? {}),
        ...atualizado,
      }),
    );
  }, []);

  const handleNavegar = useCallback((destino: ModuloAtivo) => {
    setRotaAtual(destino);
  }, []);

  const handleAbrirPerfil = useCallback(() => {
    setRotaAtual('perfil');
  }, []);

  const moduloParaLayout: ModuloAtivo =
    rotaAtual === 'perfil' ? 'configuracoes' : rotaAtual;

  const exibeGestaoUsuarios =
    rotaAtual === 'configuracoes' || rotaAtual === 'pesquisadores';

  return (
    <MainLayout
      moduloAtual={moduloParaLayout}
      onSelecionarModulo={handleNavegar}
      onAbrirPerfil={handleAbrirPerfil}
      usuario={usuarioAtual}
      onLogout={logout}
      termoBusca={termoBusca}
      onChangeBusca={setTermoBusca}
    >
      {rotaAtual === 'dashboard' && (
        <HomeServidorPage
          onNavegar={handleNavegar}
          termoBusca={termoBusca}
        />
      )}

      {rotaAtual === 'perfil' && (
        <PerfilUsuarioPage
          usuarioInicial={usuarioAtual}
          onAtualizarUsuario={handleAtualizarUsuario}
          onNavegar={handleNavegar}
          onLogout={logout}
        />
      )}

      {exibeGestaoUsuarios && <UsuariosPage />}

      {rotaAtual !== 'dashboard' &&
        rotaAtual !== 'perfil' &&
        !exibeGestaoUsuarios && (
          <ModuloPage
            modulo={rotaAtual}
            termoBusca={termoBusca}
            onVoltarDashboard={() => setRotaAtual('dashboard')}
            onIrParaUsuarios={() => setRotaAtual('configuracoes')}
          />
        )}
    </MainLayout>
  );
}

export default TabRoutes;