import { type FormEvent, useState } from 'react';
import type { ModuloAtivo } from '../types/herbario';

interface ModuloPageProps {
  modulo: ModuloAtivo;
  onVoltarDashboard: () => void;
  onIrParaUsuarios: () => void;
}

const DESCRICAO_MODULOS: Record<
  Exclude<ModuloAtivo, 'dashboard' | 'configuracoes'>,
  { titulo: string; subtitulo: string; rotaApiPrevista: string; fluxo: string[] }
> = {
  herbario: {
    titulo: 'Herbário',
    subtitulo: 'Espécimes, taxonomia, etiquetas, fotografias e fichas botânicas',
    rotaApiPrevista: 'GET /plants · GET /taxonomies',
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
  const [historicoIa, setHistoricoIa] = useState<string[]>([]);

  if (modulo === 'dashboard' || modulo === 'configuracoes') {
    return null;
  }

  const info = DESCRICAO_MODULOS[modulo];

  function handleEnviarPrompt(e: FormEvent) {
    e.preventDefault();
    const texto = promptIa.trim();
    if (!texto) return;
    setHistoricoIa((prev) => [
      ...prev,
      `Você: ${texto}`,
      'Assistente: O endpoint /ai/chat ainda não está habilitado nesta API (apenas /auth e /usuarios estão ativos). Assim que o serviço for conectado, a consulta filtrará apenas registros permitidos ao seu perfil.',
    ]);
    setPromptIa('');
  }

  return (
    <div className="space-y-4">
      <div className="bh-panel p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--bh-brand-accent)]">
            Módulo do Sistema · {info.rotaApiPrevista}
          </span>
          <h2 className="text-xl font-bold text-[var(--bh-text-primary)] mt-0.5 tracking-tight">
            {info.titulo}
          </h2>
          <p className="text-xs font-medium text-[var(--bh-text-muted)] mt-0.5">
            {info.subtitulo}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onIrParaUsuarios}
            className="bh-btn-primary"
          >
            Gerenciar Usuários (/usuarios)
          </button>
          <button
            type="button"
            onClick={onVoltarDashboard}
            className="px-3.5 py-2 rounded-[0.625rem] border border-[var(--bh-border-strong)] bg-[var(--bh-bg-surface)] hover:bg-[var(--bh-bg-hover)] text-[var(--bh-text-secondary)] text-xs font-semibold transition cursor-pointer"
          >
            ← Voltar ao Painel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bh-panel p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
              Fluxo operacional previsto
            </h3>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
              Aguardando endpoint do módulo
            </span>
          </div>

          <ol className="list-decimal list-inside space-y-2 text-xs text-[var(--bh-text-secondary)]">
            {info.fluxo.map((passo, index) => (
              <li key={index}>{passo}</li>
            ))}
          </ol>

          <div className="pt-3 border-t border-[var(--bh-border-subtle)]">
            <label className="block text-xs font-semibold text-[var(--bh-text-secondary)] mb-1.5">
              Filtro de consulta do módulo
            </label>
            <input
              type="text"
              value={filtroLocal}
              onChange={(e) => setFiltroLocal(e.target.value)}
              placeholder={`Filtrar em ${info.titulo}...`}
              className="bh-input py-2 text-xs"
            />
            <p className="text-[11px] text-[var(--bh-text-muted)] mt-2">
              Nenhuma tabela além de <code className="font-mono">usuarios</code> está exposta por controller REST ainda.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 bh-panel p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[var(--bh-text-primary)] mb-1">
              Consulta Assistida (Fluxo IA)
            </h3>
            <p className="text-xs text-[var(--bh-text-muted)] mb-3">
              Testa o fluxo de pergunta e resposta sem simular dados do acervo.
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto text-xs bg-[var(--bh-bg-subtle)] border border-[var(--bh-border-subtle)] rounded-xl p-3">
              {historicoIa.length === 0 ? (
                <p className="text-[var(--bh-text-muted)]">
                  Envie uma solicitação para acompanhar o fluxo da tela.
                </p>
              ) : (
                historicoIa.map((linha, idx) => (
                  <p key={idx} className="text-[var(--bh-text-secondary)] leading-relaxed">
                    {linha}
                  </p>
                ))
              )}
            </div>
          </div>

          <form onSubmit={handleEnviarPrompt} className="mt-3 flex gap-2">
            <input
              type="text"
              value={promptIa}
              onChange={(e) => setPromptIa(e.target.value)}
              placeholder="Ex.: Consultar permissões ou fluxo..."
              className="bh-input py-2 text-xs"
            />
            <button
              type="submit"
              className="bh-btn-primary shrink-0"
            >
              Enviar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ModuloPage;