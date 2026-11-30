import { useEffect, useMemo, useState } from 'react';
import { CardIndicador } from '../components/Home/CardIndicador';
import { usuariosService } from '../services/usuarios.service';
import type { ModuloAtivo, UsuarioAutenticado } from '../types/herbario';

interface HomeServidorPageProps {
  onNavegar: (modulo: ModuloAtivo) => void;
}

export function HomeServidorPage({ onNavegar }: HomeServidorPageProps) {
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(null);
  const [usuarios, setUsuarios] = useState<UsuarioAutenticado[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroApi, setErroApi] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      setCarregando(true);
      setErroApi(null);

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
        if (ativo) setUsuarios([]);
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

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Painel */}
      <section className="bh-panel p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--bh-brand-accent)]">
            Painel Principal · BAG &amp; Herbário Inteligente
          </span>
          <h2 className="text-xl font-bold text-[var(--bh-text-primary)] mt-0.5 tracking-tight">
            {carregando
              ? 'Carregando sessão...'
              : `Bem-vindo(a), ${usuario?.nome || usuario?.email || 'Usuário'}`}
          </h2>
          <p className="text-xs font-medium text-[var(--bh-text-muted)] mt-0.5">
            {usuario?.perfil
              ? `Perfil ativo: ${usuario.perfil} · Endpoints ativos: /auth e /usuarios`
              : 'Endpoints ativos na API: /auth e /usuarios'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavegar('configuracoes')}
            className="bh-btn-primary"
          >
            Gerenciar Usuários
          </button>
          <button
            type="button"
            onClick={() => onNavegar('pesquisa')}
            className="px-3.5 py-2 rounded-[0.625rem] bg-[var(--bh-bg-hover)] hover:bg-slate-200 text-[var(--bh-text-secondary)] text-xs font-semibold transition cursor-pointer"
          >
            Pesquisa Avançada
          </button>
          <button
            type="button"
            onClick={() => onNavegar('assistente')}
            className="px-3.5 py-2 rounded-[0.625rem] bg-emerald-50 hover:bg-emerald-100 text-[var(--bh-brand-accent)] border border-emerald-200 text-xs font-semibold transition cursor-pointer"
          >
            Assistente IA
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
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {/* Bloco 1: Usuários e Acesso (Conectado à API) */}
        <section className="bh-panel bg-[var(--bh-bg-subtle)] p-4 space-y-3">
          <h3 className="text-sm font-bold text-[var(--bh-brand-primary)] text-center pb-2 border-b border-[var(--bh-border-subtle)]">
            Usuários &amp; Acesso (API Ativa)
          </h3>

          <CardIndicador
            titulo="Usuários Cadastrados"
            valor={carregando ? '...' : resumoUsuarios.total}
            subtitulo="Via GET /usuarios (conforme perfil)"
            destaque="verde"
            onClick={() => onNavegar('configuracoes')}
          />

          <CardIndicador
            titulo="Pesquisadores / Equipe"
            valor={carregando ? '...' : resumoUsuarios.ativos}
            subtitulo="Contas ativas no PostgreSQL"
            destaque="azul"
            onClick={() => onNavegar('pesquisadores')}
          />
        </section>

        {/* Bloco 2: Acervo Botânico & BAG */}
        <section className="bh-panel bg-[var(--bh-bg-subtle)] p-4 space-y-3">
          <h3 className="text-sm font-bold text-[var(--bh-brand-primary)] text-center pb-2 border-b border-[var(--bh-border-subtle)]">
            Herbário &amp; BAG
          </h3>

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
        <section className="bh-panel bg-[var(--bh-bg-subtle)] p-4 space-y-3">
          <h3 className="text-sm font-bold text-[var(--bh-brand-primary)] text-center pb-2 border-b border-[var(--bh-border-subtle)]">
            Documentos, Fotos &amp; Planilhas
          </h3>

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