import { type FormEvent, useEffect, useState } from 'react';
import { usuariosService } from '../services/usuarios.service';
import type { ModuloAtivo, UsuarioAutenticado } from '../types/herbario';

interface PerfilUsuarioPageProps {
  usuarioInicial?: UsuarioAutenticado | null;
  onAtualizarUsuario?: (usuario: UsuarioAutenticado) => void;
  onNavegar: (modulo: ModuloAtivo) => void;
  onLogout: () => void;
}

function obterDescricaoPerfil(perfil?: string): {
  titulo: string;
  resumo: string;
  permissoes: string[];
} {
  switch (perfil) {
    case 'ADMIN':
      return {
        titulo: 'Administrador',
        resumo: 'Acesso administrativo ao sistema, contas de usuários e configurações.',
        permissoes: [
          'Consultar sessão ativa (/auth/me)',
          'Listar e cadastrar usuários (/usuarios)',
          'Acessar configurações gerais e módulos do sistema',
        ],
      };
    case 'CURADOR':
      return {
        titulo: 'Curador(a)',
        resumo: 'Curadoria técnica de coleções, acessos do BAG e registros do Herbário.',
        permissoes: [
          'Consultar sessão ativa (/auth/me)',
          'Acompanhar registros, coletas, fotos e fichas científicas',
          'Utilizar pesquisa avançada, planilhas e assistente de consulta',
        ],
      };
    case 'COLABORADOR':
      return {
        titulo: 'Colaborador(a)',
        resumo: 'Apoio operacional a registros, arquivos e fluxos de trabalho autorizados.',
        permissoes: [
          'Consultar sessão ativa (/auth/me)',
          'Navegar pelos módulos habilitados do acervo',
          'Consultar relatórios e documentação permitida',
        ],
      };
    default:
      return {
        titulo: 'Pesquisador(a)',
        resumo: 'Consulta e trabalho científico nos módulos e registros autorizados.',
        permissoes: [
          'Consultar sessão ativa (/auth/me)',
          'Pesquisar espécies, acessos, documentos e planilhas',
          'Interagir com o fluxo de consulta assistida',
        ],
      };
  }
}

function obterIniciais(nome?: string, email?: string): string {
  const base = nome?.trim() || email?.trim() || 'BH';
  if (base.includes('@') && !nome?.trim()) {
    return base.slice(0, 2).toUpperCase();
  }
  const partes = base.split(/\s+/).filter(Boolean);
  return partes.slice(0, 2).map((p) => p[0]).join('').toUpperCase() || 'BH';
}

export function PerfilUsuarioPage({
  usuarioInicial = null,
  onAtualizarUsuario,
  onNavegar,
  onLogout,
}: PerfilUsuarioPageProps) {
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(usuarioInicial);
  const [carregando, setCarregando] = useState(!usuarioInicial);
  const [erroSessao, setErroSessao] = useState<string | null>(null);

  // Campos editáveis locais / rascunho de perfil
  const [nomeEditado, setNomeEditado] = useState(usuarioInicial?.nome ?? '');
  const [emailEditado, setEmailEditado] = useState(usuarioInicial?.email ?? '');
  const [unidadeEditada, setUnidadeEditada] = useState(
    (usuarioInicial as (UsuarioAutenticado & { unidade?: string }) | null)?.unidade ??
      'Embrapa · Bagé - RS',
  );
  const [salvando, setSalvando] = useState(false);
  const [feedback, setFeedback] = useState<{
    tipo: 'sucesso' | 'aviso';
    texto: string;
  } | null>(null);

  useEffect(() => {
    let ativo = true;

    async function sincronizarSessao() {
      setCarregando(true);
      setErroSessao(null);

      try {
        const me = await usuariosService.me();
        if (!ativo) return;
        setUsuario(me);
        setNomeEditado(me.nome ?? '');
        setEmailEditado(me.email ?? '');
        onAtualizarUsuario?.(me);
      } catch {
        if (!ativo) return;
        if (usuarioInicial) {
          setErroSessao(
            'Não foi possível revalidar /auth/me agora; exibindo dados da sessão atual.',
          );
        } else {
          setErroSessao('Sessão não encontrada em /auth/me.');
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    sincronizarSessao();
    return () => {
      ativo = false;
    };
  }, [usuarioInicial, onAtualizarUsuario]);

  async function handleSalvarPerfil(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!nomeEditado.trim() || !emailEditado.trim()) {
      setFeedback({
        tipo: 'aviso',
        texto: 'Informe nome e e-mail antes de salvar.',
      });
      return;
    }

    setSalvando(true);
    try {
      const atualizadoLocal: UsuarioAutenticado & { unidade?: string } = {
        ...(usuario ?? {}),
        nome: nomeEditado.trim(),
        email: emailEditado.trim(),
        unidade: unidadeEditada.trim(),
      };

      // Se existir método atualizarPerfil / atualizarMe no serviço no futuro, pode ser plugado aqui.
      setUsuario(atualizadoLocal);
      onAtualizarUsuario?.(atualizadoLocal);
      setFeedback({
        tipo: 'sucesso',
        texto:
          'Dados do perfil atualizados na sessão ativa. Quando o endpoint de edição de perfil estiver no backend, ele poderá persistir no PostgreSQL.',
      });
    } finally {
      setSalvando(false);
    }
  }

  const infoPerfil = obterDescricaoPerfil(usuario?.perfil);
  const iniciais = obterIniciais(usuario?.nome || nomeEditado, usuario?.email || emailEditado);
  const estaAtivo = usuario?.ativo !== false;

  return (
    <div className="space-y-4">
      {/* Cabeçalho do Perfil */}
      <section className="bh-panel p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-[#187049] text-white font-extrabold text-lg flex items-center justify-center shadow-sm shrink-0">
            {iniciais}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--bh-brand-accent)] bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                Perfil do Usuário Logado
              </span>
              {usuario?.perfil && (
                <span className="text-[11px] font-semibold text-[var(--bh-text-secondary)] bg-[var(--bh-bg-subtle)] border border-[var(--bh-border-subtle)] px-2.5 py-0.5 rounded-full">
                  {infoPerfil.titulo} ({usuario.perfil})
                </span>
              )}
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                  estaAtivo
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {estaAtivo ? 'Conta Ativa' : 'Conta Inativa'}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-[var(--bh-text-primary)] mt-1 truncate">
              {carregando
                ? 'Carregando perfil...'
                : usuario?.nome || nomeEditado || 'Usuário Autenticado'}
            </h2>

            <p className="text-xs font-medium text-[var(--bh-text-muted)] truncate">
              {usuario?.email || emailEditado || 'E-mail não informado'}
              {usuario?.id !== undefined ? ` · ID #${usuario.id}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavegar('dashboard')}
            className="bh-btn bh-btn-sm bh-btn-secondary"
          >
            ← Dashboard
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="bh-btn bh-btn-sm bh-btn-secondary !text-rose-700 !border-rose-200 hover:!bg-rose-50"
          >
            🚪 Sair da sessão
          </button>
        </div>
      </section>

      {erroSessao && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800"
        >
          {erroSessao}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Coluna Esquerda: Resumo da Conta e Permissões */}
        <section className="lg:col-span-5 bh-panel p-4 sm:p-5 space-y-4">
          <div className="pb-3 border-b border-[var(--bh-border-subtle)]">
            <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
              Identidade e Acesso
            </h3>
            <p className="text-xs text-[var(--bh-text-muted)] mt-0.5">
              Dados obtidos via <code className="font-mono">GET /auth/me</code>
            </p>
          </div>

          <dl className="divide-y divide-slate-100 text-xs">
            <div className="py-2 flex items-center justify-between gap-2">
              <dt className="text-[var(--bh-text-muted)] font-medium">Nome</dt>
              <dd className="font-semibold text-[var(--bh-text-primary)] text-right">
                {usuario?.nome || nomeEditado || '—'}
              </dd>
            </div>
            <div className="py-2 flex items-center justify-between gap-2">
              <dt className="text-[var(--bh-text-muted)] font-medium">E-mail</dt>
              <dd className="font-semibold text-[var(--bh-text-primary)] text-right break-all">
                {usuario?.email || emailEditado || '—'}
              </dd>
            </div>
            <div className="py-2 flex items-center justify-between gap-2">
              <dt className="text-[var(--bh-text-muted)] font-medium">Perfil</dt>
              <dd className="font-semibold text-[var(--bh-brand-accent)] text-right">
                {infoPerfil.titulo} ({usuario?.perfil || 'PESQUISADOR'})
              </dd>
            </div>
            <div className="py-2 flex items-center justify-between gap-2">
              <dt className="text-[var(--bh-text-muted)] font-medium">Unidade</dt>
              <dd className="font-semibold text-[var(--bh-text-primary)] text-right">
                {unidadeEditada || '—'}
              </dd>
            </div>
          </dl>

          <div className="rounded-xl bg-[var(--bh-bg-subtle)] border border-[var(--bh-border-subtle)] p-3.5 space-y-2">
            <p className="text-xs font-bold text-[var(--bh-text-primary)]">
              Escopo do perfil — {infoPerfil.titulo}
            </p>
            <p className="text-xs text-[var(--bh-text-secondary)] leading-relaxed">
              {infoPerfil.resumo}
            </p>
            <ul className="space-y-1.5 pt-1 text-xs text-[var(--bh-text-secondary)]">
              {infoPerfil.permissoes.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Coluna Direita: Preferências / Dados de Exibição */}
        <section className="lg:col-span-7 bh-panel p-4 sm:p-5 space-y-4">
          <div className="pb-3 border-b border-[var(--bh-border-subtle)]">
            <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
              Dados da Sessão e Preferências
            </h3>
            <p className="text-xs text-[var(--bh-text-muted)] mt-0.5">
              Atualize informações de exibição do pesquisador na interface atual.
            </p>
          </div>

          <form onSubmit={handleSalvarPerfil} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="perfil-nome"
                  className="block text-xs font-semibold text-[var(--bh-text-secondary)] mb-1"
                >
                  Nome completo
                </label>
                <input
                  id="perfil-nome"
                  type="text"
                  value={nomeEditado}
                  onChange={(e) => setNomeEditado(e.target.value)}
                  placeholder="Seu nome completo"
                  className="bh-input !min-h-[2.25rem] !py-1.5 !text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="perfil-email"
                  className="block text-xs font-semibold text-[var(--bh-text-secondary)] mb-1"
                >
                  E-mail institucional
                </label>
                <input
                  id="perfil-email"
                  type="email"
                  value={emailEditado}
                  onChange={(e) => setEmailEditado(e.target.value)}
                  placeholder="usuario@embrapa.br"
                  className="bh-input !min-h-[2.25rem] !py-1.5 !text-xs"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="perfil-unidade"
                className="block text-xs font-semibold text-[var(--bh-text-secondary)] mb-1"
              >
                Unidade / Laboratório / Coleção
              </label>
              <input
                id="perfil-unidade"
                type="text"
                value={unidadeEditada}
                onChange={(e) => setUnidadeEditada(e.target.value)}
                placeholder="Ex.: Embrapa Pecuária Sul · Bagé - RS"
                className="bh-input !min-h-[2.25rem] !py-1.5 !text-xs"
              />
            </div>

            {feedback && (
              <div
                role="alert"
                className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                  feedback.tipo === 'sucesso'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {feedback.texto}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onNavegar('configuracoes')}
                  className="bh-btn bh-btn-sm bh-btn-secondary"
                >
                  Usuários (/usuarios)
                </button>
                <button
                  type="button"
                  onClick={() => onNavegar('assistente')}
                  className="bh-btn bh-btn-sm bh-btn-soft"
                >
                  🤖 Assistente IA
                </button>
              </div>

              <button
                type="submit"
                disabled={salvando}
                className="bh-btn bh-btn-sm bh-btn-primary"
              >
                {salvando ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default PerfilUsuarioPage;