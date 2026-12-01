import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import '../styles/layout.css';
import { type ModuloAtivo } from '../types/herbario';

export interface UsuarioLogado {
  id?: number;
  nome?: string;
  email?: string;
  cpf?: string;
  username?: string;
  perfil?: 'ADMIN' | 'CURADOR' | 'PESQUISADOR' | 'COLABORADOR' | 'CONSULTA' | string;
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
  { id: 'assistente-ia', label: 'Assistente IA', icone: '🤖', badge: 'NOVO' },
  { id: 'relatorios', label: 'Relatórios', icone: '📑' },
  { id: 'configuracoes', label: 'Configurações', icone: '⚙️' },
  { id: 'ajuda', label: 'Ajuda', icone: '❓' },
];

function formatarCpfMascarado(cpf?: string): string | null {
  if (!cpf) return null;
  const digitos = cpf.replace(/\D/g, '');
  if (digitos.length !== 11) return cpf.trim() || null;
  return `***.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-**`;
}

function obterIdentificadorVinculo(usuario: UsuarioLogado | null): string | null {
  if (!usuario) return null;
  if (usuario.email?.trim()) return usuario.email.trim();
  if (usuario.username?.trim()) return `@${usuario.username.trim().replace(/^@/, '')}`;
  const cpfFormatado = formatarCpfMascarado(usuario.cpf);
  if (cpfFormatado) return `CPF ${cpfFormatado}`;
  if (usuario.id !== undefined) return `ID #${usuario.id}`;
  return null;
}

function EmbrapaLogoProvisorio() {
  return (
    <div className="bh-brand-lockup">
      <svg
        width="34"
        height="34"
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
        <p className="bh-brand-subtitle">BAG &amp; Herbário Inteligente</p>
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
  const perfilContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuPerfilAberto) return;

    function handleClickFora(event: MouseEvent) {
      if (
        perfilContainerRef.current &&
        !perfilContainerRef.current.contains(event.target as Node)
      ) {
        setMenuPerfilAberto(false);
      }
    }

    document.addEventListener('mousedown', handleClickFora);
    return () => document.removeEventListener('mousedown', handleClickFora);
  }, [menuPerfilAberto]);

  const estaLogado = Boolean(usuario);
  const identificadorVinculo = obterIdentificadorVinculo(usuario);
  const cpfMascarado = formatarCpfMascarado(usuario?.cpf);
  const nomeExibicao =
    usuario?.nome?.trim() ||
    usuario?.username?.trim() ||
    usuario?.email?.trim() ||
    'Visitante';

  const perfilExibicao = !estaLogado
    ? 'Sessão não iniciada'
    : usuario?.perfil === 'ADMIN'
      ? 'Administrador'
      : usuario?.perfil === 'CURADOR'
        ? 'Curador(a)'
        : usuario?.perfil === 'COLABORADOR'
          ? 'Colaborador(a)'
          : usuario?.perfil === 'CONSULTA'
            ? 'Consulta / Consultor(a)'
            : 'Pesquisador(a)';

  const iniciais = estaLogado
    ? nomeExibicao
        .replace(/^@/, '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase() || 'BH'
    : 'BH';

  function handleBuscaSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!estaLogado) return;
    onBuscar?.(termoBusca.trim());
  }

  function irParaPerfil() {
    setMenuPerfilAberto(false);
    if (onAbrirPerfil) {
      onAbrirPerfil();
    } else {
      onSelecionarModulo('pesquisadores');
    }
  }

  return (
    <div className="bh-shell">
      <aside className="bh-sidebar" aria-label="Navegação principal">
        <div className="bh-sidebar-top">
          <div className="bh-sidebar-brand">
            <EmbrapaLogoProvisorio />
          </div>

          <nav className="bh-sidebar-nav">
            {ITENS_MENU.map((item) => {
              const ativo = estaLogado && moduloAtual === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!estaLogado}
                  aria-current={ativo ? 'page' : undefined}
                  onClick={() => onSelecionarModulo(item.id)}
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
                onClick={() => {
                  setMenuPerfilAberto(false);
                  onLogout();
                }}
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
          <p className="bh-status-label">Vínculo da sessão:</p>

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

          {estaLogado && usuario?.username && usuario?.email && (
            <p className="bh-status-email">@{usuario.username.replace(/^@/, '')}</p>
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
            <h1 className="bh-topbar-title">BAG &amp; Herbário Inteligente</h1>
            <p className="bh-topbar-subtitle">
              {estaLogado && identificadorVinculo
                ? `Perfil: ${perfilExibicao} · ${identificadorVinculo}`
                : 'Gestão, Pesquisa e Inteligência Documental Científica'}
            </p>
          </div>

          <form
            onSubmit={handleBuscaSubmit}
            role="search"
            className="bh-topbar-search"
          >
            <input
              type="search"
              disabled={!estaLogado}
              value={termoBusca}
              onChange={(e) => onChangeBusca(e.target.value)}
              placeholder={
                estaLogado
                  ? 'Pesquisar por planta, espécie, pesquisador, data...'
                  : 'Faça login para pesquisar no acervo...'
              }
              className="bh-topbar-search-input"
            />

            <button
              type="submit"
              disabled={!estaLogado}
              aria-label="Pesquisar"
              title="Pesquisar"
              className="bh-topbar-search-btn"
            >
              🔍
            </button>
          </form>

          <div className="bh-topbar-actions">
            <button
              type="button"
              disabled={!estaLogado}
              onClick={() => estaLogado && onSelecionarModulo('dashboard')}
              className="bh-icon-btn"
              title="Notificações"
              aria-label="Notificações"
            >
              🔔
            </button>

            <button
              type="button"
              disabled={!estaLogado}
              onClick={() => estaLogado && onSelecionarModulo('ajuda')}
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
                onClick={() => setMenuPerfilAberto((prev) => !prev)}
                className="bh-profile-trigger"
                aria-expanded={menuPerfilAberto}
                aria-haspopup="menu"
              >
                {usuario?.avatarUrl ? (
                  <img
                    src={usuario.avatarUrl}
                    alt={nomeExibicao}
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

                {estaLogado && <span className="bh-profile-caret">▾</span>}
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
                      onClick={irParaPerfil}
                      className="bh-profile-menu-item"
                    >
                      👤 Ver perfil completo
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuPerfilAberto(false);
                        onSelecionarModulo('configuracoes');
                      }}
                      className="bh-profile-menu-item"
                    >
                      ⚙️ Preferências e permissões
                    </button>
                  </div>

                  <div className="bh-profile-menu-footer">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuPerfilAberto(false);
                        onLogout();
                      }}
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