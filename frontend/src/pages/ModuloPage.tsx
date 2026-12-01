import { type FormEvent, useMemo, useState } from 'react';
import type { ModuloAtivo } from '../types/herbario';

interface ModuloPageProps {
  modulo: ModuloAtivo;
  onVoltarDashboard: () => void;
  onIrParaUsuarios: () => void;
}

interface MensagemFluxo {
  id: string;
  autor: 'usuario' | 'assistente';
  texto: string;
}

const DESCRICAO_MODULOS: Record<
  Exclude<ModuloAtivo, 'dashboard' | 'configuracoes'>,
  {
    titulo: string;
    subtitulo: string;
    rotaApiPrevista: string;
    icone: string;
    fluxo: string[];
  }
> = {
  herbario: {
    titulo: 'Herbário',
    subtitulo: 'Espécimes, taxonomia, etiquetas, fotografias e fichas botânicas',
    rotaApiPrevista: 'GET /plants · GET /taxonomies',
    icone: '🌿',
    fluxo: [
      'Localizar espécime por nome científico, família ou código.',
      'Consultar vínculos com coletas, fotografias e documentos.',
      'Exportar ficha ou planilha quando o módulo de acervo estiver ativo.',
    ],
  },
  bag: {
    titulo: 'Banco Ativo de Germoplasma (BAG)',
    subtitulo: 'Acessos de germoplasma, caracterização, coleções e curadoria',
    rotaApiPrevista: 'GET /collections · GET /accessions',
    icone: '🧬',
    fluxo: [
      'Acompanhar coleções (ex.: BAG de Forrageiras) e códigos de acesso.',
      'Vincular coletas, responsáveis técnicos e documentos de caracterização.',
      'Controlar permissões por perfil e acervo.',
    ],
  },
  documentos: {
    titulo: 'Gestão Documental',
    subtitulo: 'Documentos digitais, versões, OCR, pré-visualização e permissões',
    rotaApiPrevista: 'GET /documents · POST /documents · GET /documents/:id/versions',
    icone: '📄',
    fluxo: [
      'Upload e validação de arquivos (PDF, DOCX, XLSX, imagens).',
      'Preservação de versões, hashes e metadados no PostgreSQL.',
      'Controle de acesso e download autorizado.',
    ],
  },
  pesquisadores: {
    titulo: 'Pesquisadores e Usuários',
    subtitulo: 'Contas e perfis gerenciados diretamente pela API (/usuarios)',
    rotaApiPrevista: 'GET /usuarios · POST /usuarios · GET /usuarios/:id',
    icone: '👥',
    fluxo: [
      'Consultar usuários autenticáveis no banco PostgreSQL.',
      'Cadastrar novos usuários respeitando DTOs e perfis.',
      'Vincular responsáveis técnicos aos acervos.',
    ],
  },
  fotografias: {
    titulo: 'Fotografias',
    subtitulo: 'Galeria de imagens botânicas, coletas e metadados associados',
    rotaApiPrevista: 'GET /photos · POST /photos',
    icone: '📷',
    fluxo: [
      'Visualizar registros fotográficos vinculados a plantas e coletas.',
      'Conferir autoria, data e localização.',
      'Ampliar imagem e baixar arquivos autorizados.',
    ],
  },
  planilhas: {
    titulo: 'Planilhas Oficiais e Modelos',
    subtitulo: 'Modelos padronizados de fichas, geração de PDF/Excel e impressão',
    rotaApiPrevista: 'GET /templates · POST /templates/:id/generate',
    icone: '📊',
    fluxo: [
      'Selecionar modelo oficial aprovado.',
      'Preencher com dados do acervo mantendo o layout.',
      'Exportar para planilha/PDF ou imprimir.',
    ],
  },
  pesquisa: {
    titulo: 'Pesquisa Avançada',
    subtitulo: 'Busca por filtros combinados, código, pesquisador, data e conteúdo',
    rotaApiPrevista: 'GET /search',
    icone: '🔍',
    fluxo: [
      'Combinar filtros taxonômicos, de coleção, data e responsável.',
      'Filtrar documentos e registros conforme permissão do usuário.',
      'Exportar ou abrir os itens localizados.',
    ],
  },
  assistente: {
    titulo: 'Assistente de Pesquisa - IA',
    subtitulo: 'Consulta em linguagem natural sobre dados e documentos autorizados',
    rotaApiPrevista: 'POST /ai/chat',
    icone: '🤖',
    fluxo: [
      'Usuário envia pergunta em linguagem natural.',
      'Backend valida identidade, permissões e fontes autorizadas.',
      'Resposta apresenta referências sem inventar registros inexistentes.',
    ],
  },
  relatorios: {
    titulo: 'Relatórios e Auditoria',
    subtitulo: 'Indicadores, histórico de operações e exportação de dados',
    rotaApiPrevista: 'GET /audit · POST /reports/export',
    icone: '📑',
    fluxo: [
      'Consultar logs e atividades de usuários autorizados.',
      'Filtrar relatórios por período, coleção ou perfil.',
      'Exportar resultados para análise.',
    ],
  },
  ajuda: {
    titulo: 'Ajuda e Fluxo do Sistema',
    subtitulo: 'Guia rápido de navegação, perfis de acesso e arquitetura',
    rotaApiPrevista: 'GET / · GET /auth/me',
    icone: '❓',
    fluxo: [
      'Autenticação via JWT (/auth/login) e sessão ativa (/auth/me).',
      'Gestão de usuários via /usuarios (conforme perfil).',
      'Expansão progressiva das entidades do MER no NestJS + PostgreSQL.',
    ],
  },
};

export function ModuloPage({
  modulo,
  onVoltarDashboard,
  onIrParaUsuarios,
}: ModuloPageProps) {
  const [filtroLocal, setFiltroLocal] = useState('');
  const [promptIa, setPromptIa] = useState('');
  const [historicoIa, setHistoricoIa] = useState<MensagemFluxo[]>([]);

  if (modulo === 'dashboard' || modulo === 'configuracoes') {
    return null;
  }

  const info = DESCRICAO_MODULOS[modulo];

  const passosFiltrados = useMemo(() => {
    const termo = filtroLocal.trim().toLowerCase();
    return info.fluxo
      .map((passo, indiceOriginal) => ({ passo, indiceOriginal }))
      .filter(({ passo }) => !termo || passo.toLowerCase().includes(termo));
  }, [filtroLocal, info.fluxo]);

  function handleEnviarPrompt(e: FormEvent) {
    e.preventDefault();
    const texto = promptIa.trim();
    if (!texto) return;

    const baseId = Date.now();
    setHistoricoIa((prev) => [
      ...prev,
      { id: `${baseId}-u`, autor: 'usuario', texto },
      {
        id: `${baseId}-a`,
        autor: 'assistente',
        texto: `O endpoint de ${info.titulo} (${info.rotaApiPrevista}) ainda não está habilitado nesta API (apenas /auth e /usuarios estão ativos). Quando conectado, a consulta "${texto}" respeitará as permissões do seu perfil.`,
      },
    ]);
    setPromptIa('');
  }

  return (
    <div className="space-y-4">
      <section className="bh-panel p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-xl shrink-0">
            {info.icone}
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--bh-brand-accent)]">
              Módulo do Sistema ·{' '}
              <code className="font-mono text-[var(--bh-text-secondary)]">
                {info.rotaApiPrevista}
              </code>
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--bh-text-primary)] mt-0.5 tracking-tight">
              {info.titulo}
            </h2>
            <p className="text-xs font-medium text-[var(--bh-text-muted)] mt-0.5">
              {info.subtitulo}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onIrParaUsuarios}
            className="bh-btn bh-btn-sm bh-btn-primary"
          >
            Gerenciar Usuários (/usuarios)
          </button>
          <button
            type="button"
            onClick={onVoltarDashboard}
            className="bh-btn bh-btn-sm bh-btn-secondary"
          >
            ← Voltar ao Painel
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section className="lg:col-span-7 bh-panel p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--bh-border-subtle)]">
            <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
              Fluxo operacional previsto
            </h3>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
              Aguardando endpoint do módulo
            </span>
          </div>

          <div>
            <label
              htmlFor="filtro-modulo"
              className="block text-xs font-semibold text-[var(--bh-text-secondary)] mb-1.5"
            >
              Filtro de consulta do módulo
            </label>
            <input
              id="filtro-modulo"
              type="text"
              value={filtroLocal}
              onChange={(e) => setFiltroLocal(e.target.value)}
              placeholder={`Filtrar etapas em ${info.titulo}...`}
              className="bh-input !min-h-[2.25rem] !py-1.5 !text-xs"
            />
          </div>

          <ol className="space-y-2.5 text-xs text-[var(--bh-text-secondary)]">
            {passosFiltrados.length === 0 ? (
              <li className="rounded-xl bg-[var(--bh-bg-subtle)] border border-[var(--bh-border-subtle)] p-3 text-[var(--bh-text-muted)]">
                Nenhuma etapa corresponde ao filtro &ldquo;{filtroLocal}&rdquo;.
              </li>
            ) : (
              passosFiltrados.map(({ passo, indiceOriginal }) => (
                <li
                  key={passo}
                  className="flex items-start gap-2.5 rounded-xl bg-[var(--bh-bg-subtle)] border border-[var(--bh-border-subtle)] p-3"
                >
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-[var(--bh-brand-accent)] font-bold text-[11px] flex items-center justify-center shrink-0">
                    {indiceOriginal + 1}
                  </span>
                  <span className="leading-relaxed">{passo}</span>
                </li>
              ))
            )}
          </ol>

          <p className="text-[11px] text-[var(--bh-text-muted)] pt-2 border-t border-[var(--bh-border-subtle)]">
            Nenhuma tabela além de{' '}
            <code className="font-mono text-[var(--bh-text-secondary)]">
              usuarios
            </code>{' '}
            está exposta por controller REST ainda.
          </p>
        </section>

        <aside className="lg:col-span-5 bh-panel p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--bh-border-subtle)]">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-sm font-bold">
                  🤖
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
                    Consulta Assistida (Fluxo IA)
                  </h3>
                  <p className="text-[11px] text-[var(--bh-text-muted)]">
                    Testa o fluxo sem simular dados do acervo.
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[var(--bh-brand-accent)] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Pronto
              </span>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto text-xs bg-[var(--bh-bg-subtle)] border border-[var(--bh-border-subtle)] rounded-xl p-3">
              {historicoIa.length === 0 ? (
                <p className="text-[var(--bh-text-muted)]">
                  Envie uma solicitação para acompanhar o fluxo da tela.
                </p>
              ) : (
                historicoIa.map((item) => {
                  const ehUsuario = item.autor === 'usuario';
                  return (
                    <div
                      key={item.id}
                      className={`rounded-lg p-2.5 leading-relaxed ${
                        ehUsuario
                          ? 'bg-emerald-50 border border-emerald-200/80 text-slate-900 ml-4'
                          : 'bg-[var(--bh-bg-surface)] border border-[var(--bh-border-subtle)] text-[var(--bh-text-secondary)] mr-2'
                      }`}
                    >
                      <span className="font-bold mr-1">
                        {ehUsuario ? 'Você:' : 'Assistente:'}
                      </span>
                      <span>{item.texto}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <form onSubmit={handleEnviarPrompt} className="mt-3 flex items-center gap-2">
            <input
              type="text"
              value={promptIa}
              onChange={(e) => setPromptIa(e.target.value)}
              placeholder="Ex.: Consultar permissões ou fluxo..."
              className="bh-input !min-h-[2.25rem] !py-1.5 !text-xs flex-1"
            />
            <button
              type="submit"
              className="bh-btn bh-btn-sm bh-btn-primary shrink-0"
            >
              Enviar
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}

export default ModuloPage;