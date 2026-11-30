import { type FormEvent, type ReactNode } from 'react';
import '../styles/layout.css';
import { type ModuloAtivo } from '../types/herbario';

interface UsuarioLogado {
  id?: number;
  nome?: string;
  email?: string;
  perfil?: string;
}

interface MainLayoutProps {
  moduloAtual: ModuloAtivo;
  onSelecionarModulo: (modulo: ModuloAtivo) => void;
  usuario: UsuarioLogado | null;
  onLogout: () => void;
  termoBusca: string;
  onChangeBusca: (valor: string) => void;
  onBuscar?: (termo: string) => void;
  children: ReactNode;
}

const FONT_STACK =
  "'Inter', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";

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
  { id: 'pesquisa', label: 'Pesquisa Avançada', icone: '🔍' },
  { id: 'assistente', label: 'Assistente IA', icone: '🤖', badge: 'NOVO' },
  { id: 'relatorios', label: 'Relatórios', icone: '📑' },
  { id: 'configuracoes', label: 'Configurações', icone: '⚙️' },
  { id: 'ajuda', label: 'Ajuda', icone: '❓' },
];

function EmbrapaLogoProvisorio() {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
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

      <div className="min-w-0">
        <span
          className="text-xl font-extrabold tracking-tight text-[#0b4f8a] block leading-none"
          style={{ letterSpacing: '-0.025em' }}
        >
          Embrapa
        </span>
        <p className="text-[11px] text-emerald-700 font-semibold mt-1 tracking-tight truncate">
          BAG &amp; Herbário Inteligente
        </p>
      </div>
    </div>
  );
}

export function MainLayout({
  moduloAtual,
  onSelecionarModulo,
  usuario,
  onLogout,
  termoBusca,
  onChangeBusca,
  onBuscar,
  children,
}: MainLayoutProps) {
  const estaLogado = Boolean(usuario);
  const nomeExibicao = usuario?.nome?.trim() || 'Usuário';

  const perfilExibicao = !estaLogado
    ? 'Sessão não iniciada'
    : usuario?.perfil === 'ADMIN'
      ? 'Administrador'
      : usuario?.perfil === 'CURADOR'
        ? 'Curador(a)'
        : 'Pesquisador(a)';

  const iniciais = estaLogado
    ? nomeExibicao
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase()
    : 'BH';

  function handleBuscaSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!estaLogado) return;
    onBuscar?.(termoBusca.trim());
  }

  return (
    <div
      className="bh-shell"
      style={{
        fontFamily: FONT_STACK,
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        textRendering: 'optimizeLegibility',
      }}
    >
      <aside className="bh-sidebar" aria-label="Navegação principal">
        <div>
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
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 text-center text-base shrink-0">
                      {item.icone}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.badge && estaLogado && (
                    <span className="text-[10px] font-bold tracking-wide bg-emerald-300 text-emerald-950 px-1.5 py-0.5 rounded shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {estaLogado && (
              <button
                type="button"
                onClick={onLogout}
                className="bh-nav-item mt-2 text-rose-100 hover:bg-red-900/45 hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <span className="w-5 text-center shrink-0">🚪</span>
                  <span>Sair do sistema</span>
                </span>
              </button>
            )}
          </nav>
        </div>

        <div className="bh-sidebar-status">
          <p className="text-emerald-200/80 font-medium mb-1">
            Status da sessão
          </p>

          <p className="flex items-center gap-2 font-semibold text-emerald-300">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                estaLogado ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span>
              {estaLogado ? 'Usuário autenticado' : 'Aguardando autenticação'}
            </span>
          </p>

          {estaLogado && usuario?.email && (
            <p className="text-emerald-100/80 mt-2 break-all leading-snug">
              {usuario.email}
            </p>
          )}

          <div className="border-t border-emerald-800/70 mt-3 pt-2 text-[11px] font-medium text-emerald-200/70">
            BAG &amp; Herbário Inteligente
          </div>
        </div>
      </aside>

      <div className="bh-content-col">
        <header className="bh-topbar">
          <div className="min-w-[200px]">
            <h1
              className="text-lg font-bold text-slate-900 leading-tight"
              style={{ letterSpacing: '-0.015em' }}
            >
              BAG &amp; Herbário Inteligente
            </h1>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              Gestão, Pesquisa e Inteligência Documental Científica
            </p>
          </div>

          <form
            onSubmit={handleBuscaSubmit}
            role="search"
            className="flex-1 min-w-[240px] max-w-xl flex"
          >
            <input
              type="search"
              disabled={!estaLogado}
              value={termoBusca}
              onChange={(e) => onChangeBusca(e.target.value)}
              placeholder={
                estaLogado
                  ? 'Pesquisar planta, espécie, pesquisador, data...'
                  : 'Faça login para pesquisar no acervo...'
              }
              className="w-full border border-slate-300 bg-slate-50 px-4 py-2 rounded-l-xl text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#187049] focus:bg-white focus:ring-2 focus:ring-[#187049]/15 transition disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={!estaLogado}
              aria-label="Pesquisar"
              title="Pesquisar"
              className="px-4 bg-[#187049] hover:bg-[#125839] text-white rounded-r-xl transition disabled:opacity-50 cursor-pointer shrink-0"
            >
              🔍
            </button>
          </form>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!estaLogado}
              className="w-9 h-9 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center transition disabled:opacity-50 cursor-pointer"
              title="Notificações"
              aria-label="Notificações"
            >
              🔔
            </button>

            <button
              type="button"
              disabled={!estaLogado}
              onClick={() => estaLogado && onSelecionarModulo('ajuda')}
              className="w-9 h-9 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center font-semibold text-sm text-slate-700 transition disabled:opacity-50 cursor-pointer"
              title="Ajuda"
              aria-label="Ajuda"
            >
              ?
            </button>

            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-[#187049] text-white font-bold text-xs tracking-wide flex items-center justify-center shrink-0">
                {iniciais}
              </div>

              <div className="hidden sm:block min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate max-w-[165px]">
                  {nomeExibicao}
                </p>
                <p className="text-xs font-medium text-slate-500">
                  {perfilExibicao}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="bh-main">
          <div className="w-full max-w-[1800px] mx-auto">{children}</div>
        </main>

        <footer className="bh-footer font-medium">
          <span>BAG &amp; Herbário Inteligente · Gestão Científica</span>
          <span>Acervo Digital · BAG &amp; Herbário</span>
        </footer>
      </div>
    </div>
  );
}

export default MainLayout;