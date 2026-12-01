import { useEffect, useMemo, useState } from 'react';
import { CardIndicador } from '../components/Home/CardIndicador';
import { usuariosService } from '../services/usuarios.service';
import type { ModuloAtivo, UsuarioAutenticado } from '../types/herbario';

interface HomeServidorPageProps {
  onNavegar: (modulo: ModuloAtivo) => void;
}

function formatarPerfil(perfil?: string): string {
  switch (perfil) {
    case 'ADMIN':
      return 'Administrador';
    case 'CURADOR':
      return 'Curador(a)';
    case 'COLABORADOR':
      return 'Colaborador(a)';
    case 'PESQUISADOR':
      return 'Pesquisador(a)';
    default:
      return perfil || 'Usuário';
  }
}

export function HomeServidorPage({ onNavegar }: HomeServidorPageProps) {
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(null);
  const [usuarios, setUsuarios] = useState<UsuarioAutenticado[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroApi, setErroApi] = useState<string | null>(null);
  const [semPermissaoUsuarios, setSemPermissaoUsuarios] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      setCarregando(true);
      setErroApi(null);
      setSemPermissaoUsuarios(false);

      try {
        const me = await usuariosService.me();
        if (ativo) setUsuario(me);
      } catch {
        if (ativo) setErroApi('Não foi possível consultar /auth/me na API.');
      }

      try {
        const lista = await usuariosService.listar();
        if (ativo) setUsuarios(lista);
      } catch {
        // Perfil sem permissão de listagem em GET /usuarios retorna 403
        if (ativo) {
          setUsuarios([]);
          setSemPermissaoUsuarios(true);
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarDados();
    return () => {
      ativo = false;
    };
  }, []);

  const resumoUsuarios = useMemo(() => {
    const ativos = usuarios.filter((u) => u.ativo !== false).length;
    return {
      total: usuarios.length,
      ativos,
    };
  }, [usuarios]);

  const perfilRotulo = formatarPerfil(usuario?.perfil);

  return (
    <div className="space-y-4">
      {/* Cabeçalho do Painel */}
      <section className="bh-panel p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--bh-brand-accent)] bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
              Painel Principal · BAG &amp; Herbário Inteligente
            </span>
            {!carregando && usuario?.perfil && (
              <span className="text-[11px] font-semibold text-[var(--bh-text-secondary)] bg-[var(--bh-bg-subtle)] border border-[var(--bh-border-subtle)] px-2.5 py-0.5 rounded-full">
                Perfil: {perfilRotulo} ({usuario.perfil})
              </span>
            )}
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-[var(--bh-text-primary)] mt-1.5 tracking-tight">
            {carregando
              ? 'Carregando sessão...'
              : `Bem-vindo(a), ${usuario?.nome || usuario?.email || 'Usuário'}`}
          </h2>

          <p className="text-xs font-medium text-[var(--bh-text-muted)] mt-0.5">
            {usuario?.email ? `${usuario.email} · ` : ''}
            Endpoints ativos na API NestJS + PostgreSQL:{' '}
            <code className="font-mono text-[var(--bh-text-secondary)]">/auth</code> e{' '}
            <code className="font-mono text-[var(--bh-text-secondary)]">/usuarios</code>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavegar('configuracoes')}
            className="bh-btn bh-btn-sm bh-btn-primary"
          >
            Gerenciar Usuários
          </button>
          <button
            type="button"
            onClick={() => onNavegar('pesquisa')}
            className="bh-btn bh-btn-sm bh-btn-info"
          >
            Pesquisa Avançada
          </button>
          <button
            type="button"
            onClick={() => onNavegar('assistente')}
            className="bh-btn bh-btn-sm bh-btn-soft"
          >
            🤖 Assistente IA
          </button>
        </div>
      </section>

      {erroApi && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
        >
          {erroApi}
        </div>
      )}

      {/* Blocos Agrupados de Indicadores */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* Bloco 1: Usuários e Acesso (Conectado à API) */}
        <section className="bh-panel p-4 space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-[var(--bh-border-subtle)]">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--bh-brand-primary)]">
              Usuários &amp; Acesso
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              API Ativa
            </span>
          </div>

          <CardIndicador
            titulo="Usuários Cadastrados"
            valor={carregando ? '...' : semPermissaoUsuarios ? '—' : resumoUsuarios.total}
            subtitulo={
              semPermissaoUsuarios
                ? 'Restrito ao perfil com acesso a GET /usuarios'
                : 'Via GET /usuarios (conforme perfil)'
            }
            destaque="verde"
            onClick={() => onNavegar('configuracoes')}
          />

          <CardIndicador
            titulo="Pesquisadores / Equipe"
            valor={carregando ? '...' : semPermissaoUsuarios ? '—' : resumoUsuarios.ativos}
            subtitulo="Contas ativas no PostgreSQL"
            destaque="azul"
            onClick={() => onNavegar('pesquisadores')}
          />
        </section>

        {/* Bloco 2: Acervo Botânico & BAG */}
        <section className="bh-panel p-4 space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-[var(--bh-border-subtle)]">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--bh-brand-primary)]">
              Herbário &amp; BAG
            </h3>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--bh-bg-subtle)] text-[var(--bh-text-muted)] border border-[var(--bh-border-subtle)]">
              Acervo
            </span>
          </div>

          <CardIndicador
            titulo="Plantas / Espécimes"
            valor={0}
            subtitulo="Módulo /plants (próxima etapa)"
            destaque="verde"
            onClick={() => onNavegar('herbario')}
          />

          <CardIndicador
            titulo="Acessos do BAG & Coletas"
            valor={0}
            subtitulo="Módulos /accessions e /collects"
            destaque="ambar"
            onClick={() => onNavegar('bag')}
          />
        </section>

        {/* Bloco 3: Documentos, Mídia & Ferramentas */}
        <section className="bh-panel p-4 space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-[var(--bh-border-subtle)]">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--bh-brand-primary)]">
              Documentos, Fotos &amp; Planilhas
            </h3>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--bh-bg-subtle)] text-[var(--bh-text-muted)] border border-[var(--bh-border-subtle)]">
              Documentação
            </span>
          </div>

          <CardIndicador
            titulo="Documentos & Fotografias"
            valor={0}
            subtitulo="Módulos /documents e /photos"
            destaque="roxo"
            onClick={() => onNavegar('documentos')}
          />

          <CardIndicador
            titulo="Planilhas & Relatórios"
            valor={0}
            subtitulo="Modelos oficiais e exportação"
            destaque="verde"
            onClick={() => onNavegar('planilhas')}
          />
        </section>
      </div>
    </div>
  );
}

export default HomeServidorPage;