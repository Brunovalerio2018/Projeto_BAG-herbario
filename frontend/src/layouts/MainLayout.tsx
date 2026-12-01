import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

import '../styles/layout.css';
import { type ModuloAtivo } from '../types/herbario';

export interface UsuarioLogado {
  id?: number;
  nome?: string;
  email?: string;
  cpf?: string;
  username?: string;
  perfil?: string;
  unidade?: string;
  avatarUrl?: string;
  ultimoAcesso?: string;
}

interface MainLayoutProps {
  moduloAtual: ModuloAtivo;
  onSelecionarModulo: (modulo: ModuloAtivo) => void;
  onAbrirPerfil?: () => void;
  usuario: UsuarioLogado | null;
  onLogout: () => void;
  termoBusca: string;
  onChangeBusca: (valor: string) => void;
  onBuscar?: (termo: string) => void;
  children: ReactNode;
}

const ITENS_MENU: {
  id: ModuloAtivo;
  label: string;
  icone: string;
  badge?: string;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icone: '⌂' },
  { id: 'herbario', label: 'Herbário', icone: '🌿' },
  { id: 'bag', label: 'BAG', icone: '🧬' },
  { id: 'documentos', label: 'Documentos', icone: '📄' },
  { id: 'pesquisadores', label: 'Pesquisadores', icone: '👥' },
  { id: 'fotografias', label: 'Fotografias', icone: '📷' },
  { id: 'planilhas', label: 'Planilhas', icone: '📊' },
  { id: 'pesquisa-avancada', label: 'Pesquisa Avançada', icone: '🔍' },
  {
    id: 'assistente-ia',
    label: 'Assistente IA',
    icone: '🤖',
    badge: 'NOVO',
  },
  { id: 'relatorios', label: 'Relatórios', icone: '📑' },
  { id: 'configuracoes', label: 'Configurações', icone: '⚙️' },
  { id: 'ajuda', label: 'Ajuda', icone: '❓' },
];

function formatarCpfMascarado(cpf?: string): string | null {
  if (!cpf) return null;

  const digitos = cpf.replace(/\D/g, '');

  if (digitos.length !== 11) {
    return cpf.trim() || null;
  }

  return `***.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-**`;
}

function obterIdentificadorVinculo(
  usuario: UsuarioLogado | null,
): string | null {
  if (!usuario) return null;

  if (usuario.email?.trim()) return usuario.email.trim();

  if (usuario.username?.trim()) {
    return `@${usuario.username.trim().replace(/^@/, '')}`;
  }

  const cpf = formatarCpfMascarado(usuario.cpf);

  if (cpf) return `CPF ${cpf}`;

  if (usuario.id !== undefined) return `ID #${usuario.id}`;

  return null;
}

function obterNomePerfil(perfil?: string): string {
  const perfis: Record<string, string> = {
    ADMIN: 'Administrador',
    CURADOR: 'Curador(a)',
    PESQUISADOR: 'Pesquisador(a)',
    COLABORADOR: 'Colaborador(a)',
    CONSULTA: 'Consulta / Consultor(a)',
  };

  return perfis[(perfil ?? '').toUpperCase()] ?? 'Usuário';
}

function EmbrapaLogoProvisorio() {
  return (
    <div className="bh-brand-lockup">
      <svg
        width="38"
        height="38"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="bh-brand-emblem"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill="#0b4f8a" />

        <path
          d="M9 12.5H26.5M9 18H23.5M9 23.5H26.5"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        <path
          d="M20.5 15.2C24.5 14.8 27.2 16.8 27.5 20.5C23.8 20.8 21.1 19 20.5 15.2Z"
          fill="#22c55e"
        />
      </svg>

      <div className="bh-brand-copy">
        <span className="bh-brand-title">Embrapa</span>
        <p className="bh-brand-subtitle">
          BAG &amp; Herbário Inteligente
        </p>
      </div>
    </div>
  );
}

export function MainLayout({
  moduloAtual,
  onSelecionarModulo,
  onAbrirPerfil,
  usuario,
  onLogout,
  termoBusca,
  onChangeBusca,
  onBuscar,
  children,
}: MainLayoutProps) {
  const [menuPerfilAberto, setMenuPerfilAberto] = useState(false);
  const [sidebarAbertaMobile, setSidebarAbertaMobile] = useState(false);
  const [erroAvatar, setErroAvatar] = useState(false);

  const perfilContainerRef = useRef<HTMLDivElement | null>(null);
  const buscaInputRef = useRef<HTMLInputElement | null>(null);

  const estaLogado = Boolean(usuario);
  const identificadorVinculo = obterIdentificadorVinculo(usuario);
  const cpfMascarado = formatarCpfMascarado(usuario?.cpf);

  const nomeExibicao =
    usuario?.nome?.trim() ||
    usuario?.username?.trim() ||
    usuario?.email?.trim() ||
    'Visitante';

  const perfilExibicao = estaLogado
    ? obterNomePerfil(usuario?.perfil)
    : 'Sessão não iniciada';

  const iniciais = estaLogado
    ? nomeExibicao
        .replace(/^@/, '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte[0])
        .join('')
        .toUpperCase() || 'BH'
    : 'BH';

  useEffect(() => {
    setErroAvatar(false);
  }, [usuario?.avatarUrl]);

  useEffect(() => {
    if (!estaLogado) {
      setSidebarAbertaMobile(false);
      setMenuPerfilAberto(false);
    }
  }, [estaLogado]);

  useEffect(() => {
    if (!menuPerfilAberto && !sidebarAbertaMobile) return;

    function handleClickFora(event: MouseEvent) {
      if (
        menuPerfilAberto &&
        perfilContainerRef.current &&
        !perfilContainerRef.current.contains(event.target as Node)
      ) {
        setMenuPerfilAberto(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuPerfilAberto(false);
        setSidebarAbertaMobile(false);
      }
    }

    document.addEventListener('mousedown', handleClickFora);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickFora);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuPerfilAberto, sidebarAbertaMobile]);

  function handleBuscaSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!estaLogado) return;

    const termo = termoBusca.trim();
    if (termo) {
      onBuscar?.(termo);
    }
  }

  function handleLimparBusca() {
    onChangeBusca('');
    onBuscar?.('');
    buscaInputRef.current?.focus();
  }

  function selecionarModulo(modulo: ModuloAtivo) {
    if (!estaLogado) return;

    setMenuPerfilAberto(false);
    setSidebarAbertaMobile(false);
    onSelecionarModulo(modulo);
  }

  function irParaPerfil() {
    setMenuPerfilAberto(false);
    setSidebarAbertaMobile(false);

    if (onAbrirPerfil) {
      onAbrirPerfil();
    } else {
      onSelecionarModulo('pesquisadores');
    }
  }

  function encerrarSessao() {
    setMenuPerfilAberto(false);
    setSidebarAbertaMobile(false);
    onLogout();
  }

  return (
    <div className="bh-shell">
      {sidebarAbertaMobile && (
        <div
          className="bh-drawer-backdrop"
          onClick={() => setSidebarAbertaMobile(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`bh-sidebar ${sidebarAbertaMobile ? 'bh-sidebar-open' : ''}`}
        aria-label="Navegação principal"
      >
        <div className="bh-sidebar-top">
          <div className="bh-sidebar-brand">
            <EmbrapaLogoProvisorio />
            {sidebarAbertaMobile && (
              <button
                type="button"
                onClick={() => setSidebarAbertaMobile(false)}
                aria-label="Fechar menu"
                className="bh-icon-btn bh-drawer-close-btn"
              >
                ✕
              </button>
            )}
          </div>

          <nav className="bh-sidebar-nav">
            <span className="bh-nav-section-label">MENU PRINCIPAL</span>

            {ITENS_MENU.map((item) => {
              const ativo = estaLogado && moduloAtual === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!estaLogado}
                  aria-current={ativo ? 'page' : undefined}
                  onClick={() => selecionarModulo(item.id)}
                  className={`bh-nav-item ${ativo ? 'bh-nav-item-active' : ''}`}
                >
                  <span className="bh-nav-item-main">
                    <span className="bh-nav-icon">{item.icone}</span>
                    <span className="bh-nav-label">{item.label}</span>
                  </span>

                  {item.badge && estaLogado && (
                    <span className="bh-nav-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}

            {estaLogado && (
              <button
                type="button"
                onClick={encerrarSessao}
                className="bh-nav-item bh-nav-logout"
              >
                <span className="bh-nav-item-main">
                  <span className="bh-nav-icon">🚪</span>
                  <span className="bh-nav-label">Sair</span>
                </span>
              </button>
            )}
          </nav>
        </div>

        <div className="bh-sidebar-status">
          <p className="bh-status-label">Vínculo da sessão</p>

          <p className="bh-status-connection">
            <span
              className={`bh-status-dot ${
                estaLogado ? 'bh-status-dot-online' : 'bh-status-dot-waiting'
              }`}
            />

            <span className="bh-status-text">
              {estaLogado ? perfilExibicao : 'Aguardando autenticação'}
            </span>
          </p>

          {estaLogado && identificadorVinculo && (
            <p className="bh-status-email">{identificadorVinculo}</p>
          )}

          {usuario?.unidade && (
            <p className="bh-status-email">{usuario.unidade}</p>
          )}

          <div className="bh-status-meta">
            {usuario?.ultimoAcesso
              ? `Último acesso: ${usuario.ultimoAcesso}`
              : 'Sessão ativa · Perfil vinculado'}
          </div>
        </div>
      </aside>

      <div className="bh-content-col">
        <header className="bh-topbar">
          <div className="bh-topbar-heading">
            {estaLogado && (
              <button
                type="button"
                onClick={() => setSidebarAbertaMobile((prev) => !prev)}
                aria-label="Abrir menu de navegação"
                aria-expanded={sidebarAbertaMobile}
                className="bh-icon-btn bh-mobile-menu-btn"
              >
                ☰
              </button>
            )}

            <div className="bh-topbar-titles">
              <h1 className="bh-topbar-title">BAG &amp; Herbário Inteligente</h1>

              <p className="bh-topbar-subtitle">
                {estaLogado && identificadorVinculo
                  ? `Perfil: ${perfilExibicao} · ${identificadorVinculo}`
                  : 'Gestão, Pesquisa e Inteligência Documental Científica'}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleBuscaSubmit}
            role="search"
            className="bh-topbar-search"
          >
            <span className="bh-search-icon" aria-hidden="true">
              🔍
            </span>

            <input
              ref={buscaInputRef}
              type="search"
              disabled={!estaLogado}
              value={termoBusca}
              onChange={(event) => onChangeBusca(event.target.value)}
              placeholder={
                estaLogado
                  ? 'Pesquisar no acervo científico...'
                  : 'Faça login para pesquisar...'
              }
              className="bh-topbar-search-input"
            />

            {estaLogado && termoBusca.length > 0 && (
              <button
                type="button"
                onClick={handleLimparBusca}
                aria-label="Limpar busca"
                title="Limpar busca"
                className="bh-topbar-clear-btn"
              >
                ✕
              </button>
            )}

            <button
              type="submit"
              disabled={!estaLogado || !termoBusca.trim()}
              aria-label="Pesquisar"
              title="Pesquisar"
              className="bh-topbar-search-btn"
            >
              Pesquisar
            </button>
          </form>

          <div className="bh-topbar-actions">
            <button
              type="button"
              disabled={!estaLogado}
              onClick={() => selecionarModulo('dashboard')}
              className="bh-icon-btn"
              title="Dashboard e Notificações"
              aria-label="Dashboard e Notificações"
            >
              🔔
            </button>

            <button
              type="button"
              disabled={!estaLogado}
              onClick={() => selecionarModulo('ajuda')}
              className="bh-icon-btn"
              title="Ajuda"
              aria-label="Ajuda"
            >
              ?
            </button>

            <div ref={perfilContainerRef} className="bh-profile-box">
              <button
                type="button"
                disabled={!estaLogado}
                onClick={() => setMenuPerfilAberto((anterior) => !anterior)}
                className="bh-profile-trigger"
                aria-expanded={menuPerfilAberto}
                aria-haspopup="menu"
              >
                {usuario?.avatarUrl && !erroAvatar ? (
                  <img
                    src={usuario.avatarUrl}
                    alt={nomeExibicao}
                    onError={() => setErroAvatar(true)}
                    className="bh-profile-avatar-img"
                  />
                ) : (
                  <div className="bh-profile-avatar-initials">{iniciais}</div>
                )}

                <div className="bh-profile-meta">
                  <p className="bh-profile-name">{nomeExibicao}</p>

                  <p className="bh-profile-role">
                    {identificadorVinculo || perfilExibicao}
                  </p>
                </div>

                {estaLogado && (
                  <span className="bh-profile-caret">
                    {menuPerfilAberto ? '▴' : '▾'}
                  </span>
                )}
              </button>

              {estaLogado && menuPerfilAberto && (
                <div role="menu" className="bh-profile-menu">
                  <div className="bh-profile-menu-header">
                    <p className="bh-profile-menu-name">{nomeExibicao}</p>

                    <p className="bh-profile-menu-role">{perfilExibicao}</p>

                    {usuario?.email && (
                      <p className="bh-profile-menu-email">{usuario.email}</p>
                    )}

                    {usuario?.username && (
                      <p className="bh-profile-menu-unit">
                        @{usuario.username.replace(/^@/, '')}
                      </p>
                    )}

                    {cpfMascarado && (
                      <p className="bh-profile-menu-unit">CPF: {cpfMascarado}</p>
                    )}

                    {usuario?.unidade && (
                      <p className="bh-profile-menu-unit">{usuario.unidade}</p>
                    )}
                  </div>

                  <div className="bh-profile-menu-group">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => selecionarModulo('dashboard')}
                      className="bh-profile-menu-item"
                    >
                      ⌂ Ir para o Dashboard
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={irParaPerfil}
                      className="bh-profile-menu-item"
                    >
                      👤 Ver perfil completo
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => selecionarModulo('configuracoes')}
                      className="bh-profile-menu-item"
                    >
                      ⚙️ Preferências e permissões
                    </button>
                  </div>

                  <div className="bh-profile-menu-footer">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={encerrarSessao}
                      className="bh-profile-menu-item bh-profile-menu-logout"
                    >
                      🚪 Encerrar sessão
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="bh-main">
          <div className="bh-main-inner">{children}</div>
        </main>

        <footer className="bh-footer">
          <span>BAG &amp; Herbário Inteligente · Gestão Científica</span>

          <span>
            {estaLogado && identificadorVinculo
              ? `Vinculado a: ${identificadorVinculo}`
              : 'Acervo Digital · BAG & Herbário'}
          </span>
        </footer>
      </div>
    </div>
  );
}

export default MainLayout;