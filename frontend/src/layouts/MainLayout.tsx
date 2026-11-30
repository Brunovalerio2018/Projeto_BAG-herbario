import { type ReactNode } from 'react';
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
  children: ReactNode;
}

const ITENS_MENU: { id: ModuloAtivo; label: string; icone: string; badge?: string }[] = [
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

export function MainLayout({
  moduloAtual,
  onSelecionarModulo,
  usuario,
  onLogout,
  termoBusca,
  onChangeBusca,
  children,
}: MainLayoutProps) {
  const nomeExibicao = usuario?.nome || 'Ana Cristina Mazzocato';
  const perfilExibicao =
    usuario?.perfil === 'ADMIN'
      ? 'Administrador'
      : usuario?.perfil === 'CURADOR'
        ? 'Curadora'
        : 'Pesquisadora';

  return (
    <div className="min-h-screen flex bg-slate-100 text-slate-800">
      {/* Sidebar Verde Embrapa */}
      <aside className="w-60 shrink-0 bg-[#145338] text-white flex flex-col justify-between shadow-lg">
        <div>
          {/* Brand Embrapa */}
          <div className="bg-white px-5 py-4 border-b border-slate-200 flex items-center gap-2">
            <span className="text-2xl font-extrabold tracking-tight text-[#0b4f8a]">
              Embrapa
            </span>
          </div>

          {/* Navegação */}
          <nav className="py-3 px-2.5 space-y-1">
            {ITENS_MENU.map((item) => {
              const ativo = moduloAtual === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelecionarModulo(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                    ativo
                      ? 'bg-[#218257] text-white shadow-sm'
                      : 'text-emerald-100/90 hover:bg-[#1b6947] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="text-base leading-none">{item.icone}</span>
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="text-[10px] font-bold bg-emerald-400 text-emerald-950 px-1.5 py-0.5 rounded">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-emerald-100/90 hover:bg-red-900/40 hover:text-white transition cursor-pointer mt-2"
            >
              <span>🚪</span>
              <span>Sair</span>
            </button>
          </nav>
        </div>

        {/* Rodapé da Sidebar */}
        <div className="p-3.5 bg-[#0f412b] border-t border-emerald-800/60 text-xs space-y-2">
          <div>
            <p className="text-emerald-200/80">Conectado com:</p>
            <p className="font-semibold text-emerald-300 flex items-center gap-1.5 mt-0.5">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
              Conta Embrapa
            </p>
          </div>
          <div className="text-[11px] text-emerald-200/70">
            <p>E-mail: {usuario?.email || 'admin@embrapa.br'}</p>
            <p>API: http://192.168.0.10:3000</p>
          </div>
        </div>
      </aside>

      {/* Área Principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="bg-white border-b border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-slate-800 leading-tight">
              BAG &amp; Herbário Inteligente
            </h1>
            <p className="text-xs text-slate-500">
              Gestão, Pesquisa e Inteligência Documental Científica
            </p>
          </div>

          {/* Barra de Busca */}
          <div className="flex-1 max-w-md flex">
            <input
              type="text"
              value={termoBusca}
              onChange={(e) => onChangeBusca(e.target.value)}
              placeholder="Pesquisar por planta, espécie, pesquisador, data..."
              className="w-full rounded-l-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-700 placeholder-slate-400 focus:border-[#1d7a50] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              className="rounded-r-lg bg-[#1d7a50] hover:bg-[#16613f] px-4 text-white text-sm font-medium transition cursor-pointer"
              title="Pesquisar"
            >
              🔍
            </button>
          </div>

          {/* Perfil do Usuário */}
          <div className="flex items-center gap-3">
            <span
              className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 text-sm"
              title="Notificações"
            >
              🔔
            </span>
            <button
              type="button"
              onClick={() => onSelecionarModulo('ajuda')}
              className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 text-sm cursor-pointer"
              title="Ajuda"
            >
              ?
            </button>
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
                {nomeExibicao
                  .split(' ')
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="text-left leading-tight">
                <p className="text-sm font-semibold text-slate-800">
                  {nomeExibicao}
                </p>
                <p className="text-xs text-slate-500">{perfilExibicao}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Conteúdo */}
        <main className="flex-1 p-5 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}