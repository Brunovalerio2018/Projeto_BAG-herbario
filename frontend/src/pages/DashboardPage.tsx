import { type FormEvent, useEffect, useMemo, useState } from 'react';
import api from '../config/api';
import {
  analyticsService,
  type DashboardResumoApi,
} from '../services/analytics.service';
import { usuariosService } from '../services/usuarios.service';
import type { ModuloAtivo, UsuarioAutenticado } from '../types/herbario';
import { DashboardGraficos } from './DashboardGraficos';

type AbaPlanta =
  | 'geral'
  | 'documentos'
  | 'fotos'
  | 'coletas'
  | 'relacionamentos'
  | 'historico';

export interface PlantaApiItem {
  id: number;
  codigo?: string;
  status?: string;
  visibilidade?: 'PUBLICO' | 'INTERNO' | 'RESTRITO' | string;
  collectionId?: number | null;
  taxonomyId?: number | null;
  responsavelId?: number | null;
  usuarioId?: number | null;
  createdById?: number | null;
  responsavelEmail?: string | null;
  responsavelCpf?: string | null;
  responsavelUsername?: string | null;
  genetica?: {
    dnaResumo?: string;
    genoma?: string;
    marcadores?: string[];
    variabilidade?: string;
    distribuicao?: string;
  } | null;
  taxonomy?: {
    nomeCientifico?: string;
    nomePopular?: string;
    familia?: string;
  } | null;
  collection?: {
    nome?: string;
  } | null;
  responsavel?: {
    nome?: string;
    email?: string;
    cpf?: string;
    username?: string;
  } | null;
}

interface DashboardPageProps {
  termoBusca?: string;
  usuario?: (UsuarioAutenticado & {
    cpf?: string;
    username?: string;
    unidade?: string;
  }) | null;
  onSelecionarModulo?: (modulo: ModuloAtivo) => void;
}

interface MensagemChat {
  id: string;
  autor: 'usuario' | 'assistente';
  texto: string;
  hora: string;
}

interface LinhaFicha {
  campo: string;
  valor: string;
  italico?: boolean;
}

const FICHA_PADRAO: LinhaFicha[] = [
  { campo: 'Nome Científico', valor: 'Paspalum notatum Flüggé', italico: true },
  { campo: 'Nome Popular', valor: 'Grama-forquilha' },
  { campo: 'Família', valor: 'Poaceae' },
  { campo: 'Coleção', valor: 'BAG de Forrageiras' },
  { campo: 'Código de Acesso', valor: 'BRA-4587' },
  { campo: 'Pesquisadora Responsável', valor: 'Ana Cristina Mazzocato' },
  { campo: 'Data do Registro', valor: '15/08/2020' },
  { campo: 'Local de Coleta', valor: 'Bagé - RS' },
  { campo: 'Coordenadas', valor: '-31.3297, -54.1056' },
];

const VARIABILIDADE_PADRAO = [
  { periodo: '2019', indice: 38 },
  { periodo: '2020', indice: 52 },
  { periodo: '2021', indice: 68 },
  { periodo: '2022', indice: 77 },
  { periodo: '2023', indice: 85 },
];

const MARCADORES_PADRAO = [
  { nome: 'SSR', valor: 45, cor: '#10b981' },
  { nome: 'SNP', valor: 35, cor: '#0284c7' },
  { nome: 'Outros', valor: 20, cor: '#8b5cf6' },
];

const ARQUIVOS_RELACIONADOS = [
  {
    nome: 'Ficha de Identificação.pdf',
    meta: '2,4 MB',
    badge: 'PDF',
    cor: 'bg-red-100 text-red-700',
    destino: 'documentos' as ModuloAtivo,
  },
  {
    nome: 'Planilha de Caracterização.xlsx',
    meta: '156 KB',
    badge: 'XLSX',
    cor: 'bg-emerald-100 text-emerald-800',
    destino: 'planilhas' as ModuloAtivo,
  },
  {
    nome: 'Fotos da Coleta (18 imagens)',
    meta: '12,8 MB',
    badge: 'IMG',
    cor: 'bg-sky-100 text-sky-800',
    destino: 'fotografias' as ModuloAtivo,
  },
  {
    nome: 'Relatório Técnico.pdf',
    meta: '3,1 MB',
    badge: 'PDF',
    cor: 'bg-red-100 text-red-700',
    destino: 'relatorios' as ModuloAtivo,
  },
  {
    nome: 'Artigo Cientifico.docx',
    meta: '842 KB',
    badge: 'DOCX',
    cor: 'bg-blue-100 text-blue-800',
    destino: 'documentos' as ModuloAtivo,
  },
];

const LINHA_DO_TEMPO = [
  {
    data: '15/08/2020 - 14:30',
    evento: 'Registro da planta no BAG',
    corPonto: 'bg-emerald-500 ring-emerald-500/20',
  },
  {
    data: '16/08/2020 - 09:20',
    evento: 'Inclusão de fotos e documentos',
    corPonto: 'bg-sky-500 ring-sky-500/20',
  },
  {
    data: '18/08/2020 - 11:15',
    evento: 'Atualização da identificação',
    corPonto: 'bg-amber-500 ring-amber-500/20',
  },
  {
    data: '20/08/2020 - 16:45',
    evento: 'Vinculação com o Herbário',
    corPonto: 'bg-emerald-700 ring-emerald-700/20',
  },
];

const PLANILHAS_OFICIAIS = [
  {
    titulo: 'Ficha de Registro do BAG',
    subtitulo: 'Modelo oficial • Atualizado em 2024',
  },
  {
    titulo: 'Ficha de Coleta do Herbário',
    subtitulo: 'Modelo oficial • Atualizado em 2024',
  },
  {
    titulo: 'Planilha de Caracterização',
    subtitulo: 'Modelo oficial • Atualizado em 2024',
  },
];

const MENSAGENS_INICIAIS: MensagemChat[] = [
  {
    id: 'm-1',
    autor: 'usuario',
    texto:
      'Quais são os dados principais da Paspalum notatum registrada no BAG?',
    hora: '10:24',
  },
  {
    id: 'm-2',
    autor: 'assistente',
    texto:
      'A Paspalum notatum Flüggé (Grama-forquilha, família Poaceae) está registrada sob o código BRA-4587 no BAG de Forrageiras, com coleta em Bagé - RS (-31.3297, -54.1056), registro em 15/08/2020 e 12 arquivos relacionados.',
    hora: '10:24',
  },
];

const RESUMO_ABAS: Record<
  Exclude<AbaPlanta, 'geral'>,
  { titulo: string; descricao: string; modulo: ModuloAtivo; acao: string }
> = {
  documentos: {
    titulo: 'Documentos Vinculados',
    descricao:
      'Fichas de identificação, relatórios técnicos, artigos e documentos digitalizados associados ao registro selecionado.',
    modulo: 'documentos',
    acao: 'Abrir Central de Documentos →',
  },
  fotos: {
    titulo: 'Fotografias do Espécime',
    descricao:
      'Imagens de campo, inflorescências, folhas, sementes e exsicatas vinculadas à planta.',
    modulo: 'fotografias',
    acao: 'Abrir Galeria de Fotografias →',
  },
  coletas: {
    titulo: 'Registros de Coleta',
    descricao:
      'Eventos de coleta georreferenciados com responsáveis, datas e coordenadas.',
    modulo: 'pesquisa-avancada',
    acao: 'Consultar Coletas na Pesquisa Avançada →',
  },
  relacionamentos: {
    titulo: 'Relacionamentos Taxonômicos e BAG',
    descricao:
      'Vínculos entre acesso, taxonomia, coleção do BAG e registros do Herbário.',
    modulo: 'bag',
    acao: 'Ver Detalhes no BAG →',
  },
  historico: {
    titulo: 'Histórico de Auditoria e Alterações',
    descricao:
      'Registro cronológico de cadastros, atualizações de identificação, downloads e consultas no acervo.',
    modulo: 'relatorios',
    acao: 'Ver Relatórios e Auditoria →',
  },
};

function normalizarCpf(cpf?: string | null): string {
  return (cpf ?? '').replace(/\D/g, '');
}

function pertenceAoUsuario(
  planta: PlantaApiItem,
  usuario?: DashboardPageProps['usuario'],
): boolean {
  if (!usuario) return false;

  if (
    usuario.id !== undefined &&
    (planta.responsavelId === usuario.id ||
      planta.usuarioId === usuario.id ||
      planta.createdById === usuario.id)
  ) {
    return true;
  }

  const emailUser = usuario.email?.trim().toLowerCase();
  const emailPlanta = (
    planta.responsavelEmail ??
    planta.responsavel?.email ??
    ''
  )
    .trim()
    .toLowerCase();
  if (emailUser && emailPlanta && emailUser === emailPlanta) {
    return true;
  }

  const cpfUser = normalizarCpf(usuario.cpf);
  const cpfPlanta = normalizarCpf(
    planta.responsavelCpf ?? planta.responsavel?.cpf,
  );
  if (cpfUser && cpfPlanta && cpfUser === cpfPlanta) {
    return true;
  }

  const userName = usuario.username?.trim().replace(/^@/, '').toLowerCase();
  const plantaUser = (
    planta.responsavelUsername ??
    planta.responsavel?.username ??
    ''
  )
    .trim()
    .replace(/^@/, '')
    .toLowerCase();
  if (userName && plantaUser && userName === plantaUser) {
    return true;
  }

  return false;
}

export function DashboardPage({
  termoBusca = '',
  usuario: usuarioProp = null,
  onSelecionarModulo,
}: DashboardPageProps) {
  const [abaAtiva, setAbaAtiva] = useState<AbaPlanta>('geral');
  const [perguntaIa, setPerguntaIa] = useState('');
  const [mensagensExtra, setMensagensExtra] = useState<MensagemChat[]>([]);
  const [ampliarImagem, setAmpliarImagem] = useState(false);
  const [menuMaisAberto, setMenuMaisAberto] = useState(false);
  const [feedbackAcao, setFeedbackAcao] = useState('');

  const [usuarioSessao, setUsuarioSessao] =
    useState<DashboardPageProps['usuario']>(usuarioProp);
  const [resumoAnalytics, setResumoAnalytics] =
    useState<DashboardResumoApi | null>(null);
  const [plantasApi, setPlantasApi] = useState<PlantaApiItem[]>([]);
  const [totalUsuariosApi, setTotalUsuariosApi] = useState<number | null>(null);
  const [plantaAtivaId, setPlantaAtivaId] = useState<number | null>(null);

  useEffect(() => {
    if (usuarioProp) {
      setUsuarioSessao(usuarioProp);
    }
  }, [usuarioProp]);

  useEffect(() => {
    let ativo = true;

    async function carregarDadosIntegrados() {
      let userAtual = usuarioProp;

      if (!userAtual) {
        try {
          userAtual = await usuariosService.me();
          if (ativo) setUsuarioSessao(userAtual);
        } catch {
          // Mantém null se não houver sessão em /auth/me
        }
      }

      try {
        const resumo = await analyticsService.obterDashboard();
        if (ativo && resumo) {
          setResumoAnalytics(resumo);
        }
      } catch {
        if (ativo) setResumoAnalytics(null);
      }

      try {
        const { data } = await api.get<PlantaApiItem[]>('/plants');
        if (ativo && Array.isArray(data)) {
          setPlantasApi(data);
          if (data.length > 0) {
            const vinculada = userAtual
              ? data.find((p) => pertenceAoUsuario(p, userAtual))
              : undefined;
            setPlantaAtivaId((prev) => prev ?? vinculada?.id ?? data[0].id);
          }
        }
      } catch {
        if (ativo) setPlantasApi([]);
      }

      try {
        const listaUsuarios = await usuariosService.listar();
        if (ativo && Array.isArray(listaUsuarios)) {
          setTotalUsuariosApi(listaUsuarios.length);
        }
      } catch {
        if (ativo) setTotalUsuariosApi(null);
      }
    }

    carregarDadosIntegrados();
    return () => {
      ativo = false;
    };
  }, [usuarioProp]);

  const minhasPlantas = useMemo(() => {
    if (!usuarioSessao) return plantasApi;
    const filtradas = plantasApi.filter((p) =>
      pertenceAoUsuario(p, usuarioSessao),
    );
    return filtradas.length > 0 ? filtradas : plantasApi;
  }, [plantasApi, usuarioSessao]);

  const plantaSelecionada = useMemo(() => {
    if (!plantasApi.length) return null;
    return (
      plantasApi.find((p) => p.id === plantaAtivaId) ??
      minhasPlantas[0] ??
      plantasApi[0]
    );
  }, [plantasApi, minhasPlantas, plantaAtivaId]);

  const fichaExibida = useMemo<LinhaFicha[]>(() => {
    if (!plantaSelecionada) return FICHA_PADRAO;

    const responsavelNome =
      plantaSelecionada.responsavel?.nome ||
      usuarioSessao?.nome ||
      'Ana Cristina Mazzocato';

    return [
      {
        campo: 'Nome Científico',
        valor:
          plantaSelecionada.taxonomy?.nomeCientifico ||
          'Paspalum notatum Flüggé',
        italico: true,
      },
      {
        campo: 'Nome Popular',
        valor: plantaSelecionada.taxonomy?.nomePopular || 'Grama-forquilha',
      },
      {
        campo: 'Família',
        valor: plantaSelecionada.taxonomy?.familia || 'Poaceae',
      },
      {
        campo: 'Coleção',
        valor: plantaSelecionada.collection?.nome || 'BAG de Forrageiras',
      },
      {
        campo: 'Código de Acesso',
        valor: plantaSelecionada.codigo || `PLT-${plantaSelecionada.id}`,
      },
      {
        campo: 'Responsável',
        valor: responsavelNome,
      },
      {
        campo: 'Data do Registro',
        valor: '15/08/2020',
      },
      {
        campo: 'Local de Coleta',
        valor: 'Bagé - RS',
      },
      {
        campo: 'Coordenadas',
        valor: '-31.3297, -54.1056',
      },
    ];
  }, [plantaSelecionada, usuarioSessao]);

  const kpis = useMemo(() => {
    const apiKpis = resumoAnalytics?.kpis;
    const plantasCount =
      plantasApi.length > 0
        ? plantasApi.length
        : apiKpis && apiKpis.plantasRegistradas > 0
          ? apiKpis.plantasRegistradas
          : null;

    const bagCount =
      minhasPlantas.length > 0
        ? minhasPlantas.length
        : apiKpis && apiKpis.acessosBag > 0
          ? apiKpis.acessosBag
          : null;

    const usersCount =
      totalUsuariosApi !== null
        ? totalUsuariosApi
        : apiKpis && apiKpis.pesquisadores > 0
          ? apiKpis.pesquisadores
          : null;

    return [
      {
        label: 'Plantas Registradas',
        valor: plantasCount !== null ? String(plantasCount) : '12.458',
        icone: '🌿',
        tom: 'text-emerald-700 bg-emerald-50 border-emerald-100',
      },
      {
        label: 'Documentos Cadastrados',
        valor:
          apiKpis && apiKpis.documentosCatalogados > 0
            ? String(apiKpis.documentosCatalogados)
            : '24.893',
        icone: '📄',
        tom: 'text-emerald-700 bg-emerald-50 border-emerald-100',
      },
      {
        label: 'Fotos e Imagens',
        valor:
          apiKpis && apiKpis.fotosImagens > 0
            ? String(apiKpis.fotosImagens)
            : '18.732',
        icone: '🖼️',
        tom: 'text-teal-700 bg-teal-50 border-teal-100',
      },
      {
        label: 'Acessos do BAG',
        valor: bagCount !== null ? String(bagCount) : '6.215',
        icone: '🧬',
        tom: 'text-amber-700 bg-amber-50 border-amber-100',
      },
      {
        label: 'Pesquisadores',
        valor: usersCount !== null ? String(usersCount) : '147',
        icone: '👥',
        tom: 'text-green-800 bg-green-100/80 border-green-200',
      },
    ];
  }, [resumoAnalytics, plantasApi.length, minhasPlantas.length, totalUsuariosApi]);

  const variabilidadeGrafico =
    resumoAnalytics?.variabilidadeGenetica?.length
      ? resumoAnalytics.variabilidadeGenetica
      : VARIABILIDADE_PADRAO;

  const marcadoresGrafico =
    resumoAnalytics?.distribuicaoMarcadores?.length
      ? resumoAnalytics.distribuicaoMarcadores
      : MARCADORES_PADRAO;

  const mensagensChat = [...MENSAGENS_INICIAIS, ...mensagensExtra];

  function navegar(modulo: ModuloAtivo) {
    setMenuMaisAberto(false);
    onSelecionarModulo?.(modulo);
  }

  function handleEnviarPergunta(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const texto = perguntaIa.trim();
    if (!texto) return;

    const horaAtual = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const codigoRef = plantaSelecionada?.codigo || 'BRA-4587';

    setMensagensExtra((prev) => [
      ...prev,
      {
        id: `${Date.now()}-u`,
        autor: 'usuario',
        texto,
        hora: horaAtual,
      },
      {
        id: `${Date.now()}-a`,
        autor: 'assistente',
        texto: `Consulta registrada para "${texto}" no acervo (${codigoRef}). Abra o módulo Assistente IA para histórico completo.`,
        hora: horaAtual,
      },
    ]);
    setPerguntaIa('');
  }

  const codigoDestaque = plantaSelecionada?.codigo || 'BRA-4587';
  const nomeCientificoDestaque =
    plantaSelecionada?.taxonomy?.nomeCientifico || 'Paspalum notatum';

  return (
    <div className="space-y-3.5">
      {termoBusca.trim() && (
        <div className="bh-panel px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[var(--bh-text-secondary)]">
            Filtro ativo na busca:{' '}
            <strong className="text-[var(--bh-text-primary)]">
              {termoBusca}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => navegar('pesquisa-avancada')}
            className="text-[var(--bh-brand-accent)] font-semibold hover:underline cursor-pointer"
          >
            Abrir na Pesquisa Avançada →
          </button>
        </div>
      )}

      {feedbackAcao && (
        <div className="bh-panel px-4 py-2 flex items-center justify-between gap-2 text-xs border border-emerald-200 bg-emerald-50/70">
          <span className="text-emerald-900 font-medium">{feedbackAcao}</span>
          <button
            type="button"
            onClick={() => setFeedbackAcao('')}
            className="text-emerald-700 font-semibold hover:underline cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* 1. Faixa de KPIs */}
      <section
        aria-label="Indicadores gerais"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
      >
        {kpis.map((item) => (
          <div key={item.label} className="bh-kpi-card">
            <div
              className={`w-11 h-11 rounded-xl border flex items-center justify-center text-xl shrink-0 ${item.tom}`}
            >
              {item.icone}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--bh-text-muted)] truncate">
                {item.label}
              </p>
              <p className="text-xl font-bold text-[var(--bh-text-primary)] leading-tight mt-0.5 tabular-nums">
                {item.valor}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* 2. Grade Principal */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-stretch">
        <div className="xl:col-span-8 flex flex-col gap-3.5 min-w-0">
          {/* Card Detalhes da Planta */}
          <div className="bh-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[var(--bh-border-subtle)]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[var(--bh-brand-accent)] text-base">
                  🌱
                </span>
                <h2 className="text-base font-bold text-[var(--bh-text-primary)]">
                  Detalhes da Planta
                </h2>
                {plantasApi.length > 1 && (
                  <select
                    aria-label="Selecionar planta"
                    value={plantaSelecionada?.id ?? ''}
                    onChange={(e) => setPlantaAtivaId(Number(e.target.value))}
                    className="bh-select !w-auto !min-h-[2rem] !py-1 !text-xs"
                  >
                    {plantasApi.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.codigo || `Planta #${p.id}`}
                        {p.taxonomy?.nomeCientifico
                          ? ` — ${p.taxonomy.nomeCientifico}`
                          : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="relative flex flex-wrap items-center gap-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => navegar('herbario')}
                  className="bh-btn bh-btn-sm bh-btn-primary"
                >
                  ✎ Editar
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bh-btn bh-btn-sm bh-btn-secondary"
                >
                  🖨 Imprimir
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFeedbackAcao(
                      `Preparando exportação em PDF da ficha de ${nomeCientificoDestaque} (${codigoDestaque})...`,
                    );
                    navegar('planilhas');
                  }}
                  className="bh-btn bh-btn-sm bh-btn-secondary"
                >
                  ⬇ Baixar PDF
                </button>
                <button
                  type="button"
                  onClick={() => setMenuMaisAberto((prev) => !prev)}
                  className="bh-btn bh-btn-sm bh-btn-secondary"
                >
                  Mais Opções ▾
                </button>

                {menuMaisAberto && (
                  <div className="absolute right-0 top-9 z-20 w-44 rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-surface)] shadow-lg py-1 text-left">
                    <button
                      type="button"
                      onClick={() => navegar('documentos')}
                      className="w-full px-3 py-2 text-xs text-[var(--bh-text-secondary)] hover:bg-[var(--bh-bg-hover)] text-left cursor-pointer"
                    >
                      📄 Ver documentos
                    </button>
                    <button
                      type="button"
                      onClick={() => navegar('fotografias')}
                      className="w-full px-3 py-2 text-xs text-[var(--bh-text-secondary)] hover:bg-[var(--bh-bg-hover)] text-left cursor-pointer"
                    >
                      📷 Galeria de fotos
                    </button>
                    <button
                      type="button"
                      onClick={() => navegar('relatorios')}
                      className="w-full px-3 py-2 text-xs text-[var(--bh-text-secondary)] hover:bg-[var(--bh-bg-hover)] text-left cursor-pointer"
                    >
                      📑 Exportar relatório
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
              {/* Espaço reservado para imagem do espécime */}
              <div className="lg:col-span-4">
                <div
                  className={`relative rounded-xl overflow-hidden border border-emerald-900/15 bg-gradient-to-br from-emerald-800 via-green-700 to-lime-800 transition-all ${
                    ampliarImagem ? 'aspect-square' : 'aspect-[4/3.2]'
                  }`}
                >
                  <div className="w-full h-full flex flex-col items-center justify-center text-emerald-50 text-center px-3 pb-7">
                    <span className="text-2xl mb-1" aria-hidden="true">
                      🌾
                    </span>
                    <span className="text-xs font-bold tracking-tight">
                      Espécime em Destaque
                    </span>
                    <span className="italic text-[11px] text-emerald-200 mt-0.5">
                      {nomeCientificoDestaque} • {codigoDestaque}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAmpliarImagem((prev) => !prev)}
                    className="absolute bottom-2.5 left-2.5 bg-slate-900/80 hover:bg-slate-900 text-white text-[11px] font-medium px-2.5 py-1 rounded-md transition cursor-pointer"
                  >
                    {ampliarImagem ? '↙ Reduzir imagem' : '🔍 Ampliar imagem'}
                  </button>
                </div>
              </div>

              {/* Tabela de atributos da planta */}
              <div className="lg:col-span-4 divide-y divide-slate-100 text-xs">
                {fichaExibida.map((linha) => (
                  <div
                    key={linha.campo}
                    className="py-1.5 flex items-baseline justify-between gap-2"
                  >
                    <span className="text-[var(--bh-text-muted)] font-medium shrink-0">
                      {linha.campo}:
                    </span>
                    <span
                      className={`font-semibold text-[var(--bh-text-primary)] text-right ${
                        linha.italico ? 'italic' : ''
                      }`}
                    >
                      {linha.valor}
                    </span>
                  </div>
                ))}
                <div className="py-1.5 flex items-center justify-between gap-2">
                  <span className="text-[var(--bh-text-muted)] font-medium">
                    Status:
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold text-[11px]">
                    {plantaSelecionada?.status || 'Ativo'}
                  </span>
                </div>
              </div>

              {/* Arquivos Relacionados */}
              <div className="lg:col-span-4 bg-[var(--bh-bg-subtle)] border border-[var(--bh-border-subtle)] rounded-xl p-3">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-bold text-[var(--bh-text-primary)] flex items-center gap-1.5">
                    <span className="text-[var(--bh-brand-accent)]">↻</span>
                    Arquivos Relacionados (12)
                  </h3>
                </div>

                <ul className="space-y-1.5">
                  {ARQUIVOS_RELACIONADOS.map((arq) => (
                    <li
                      key={arq.nome}
                      className="flex items-center justify-between gap-2 bg-[var(--bh-bg-surface)] border border-[var(--bh-border-subtle)] rounded-lg px-2.5 py-1.5 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${arq.cor}`}
                        >
                          {arq.badge}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-[var(--bh-text-primary)] truncate">
                            {arq.nome}
                          </p>
                          <p className="text-[10px] text-[var(--bh-text-muted)]">
                            {arq.meta}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navegar(arq.destino)}
                        title={`Abrir ${arq.nome}`}
                        aria-label={`Abrir ${arq.nome}`}
                        className="text-sky-700 hover:text-sky-900 font-bold px-1 cursor-pointer shrink-0"
                      >
                        ⬇
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Gráficos de Análises Genéticas (Linha + Rosca) */}
          <DashboardGraficos
            variabilidade={variabilidadeGrafico}
            marcadores={marcadoresGrafico}
            onVerMais={() => navegar('relatorios')}
          />

          {/* Card de Abas + Linha do Tempo / Mapa de Coleta / Planilhas Oficiais */}
          <div className="bh-panel p-4 flex-1 flex flex-col justify-between">
            <div
              role="tablist"
              aria-label="Seções do espécime"
              className="flex flex-wrap gap-1 border-b border-[var(--bh-border-subtle)] mb-3.5"
            >
              {(
                [
                  ['geral', 'Informações Gerais'],
                  ['documentos', 'Documentos (12)'],
                  ['fotos', 'Fotos (18)'],
                  ['coletas', 'Coletas (3)'],
                  ['relacionamentos', 'Relacionamentos'],
                  ['historico', 'Histórico'],
                ] as [AbaPlanta, string][]
              ).map(([chave, rotulo]) => (
                <button
                  key={chave}
                  type="button"
                  role="tab"
                  aria-selected={abaAtiva === chave}
                  onClick={() => setAbaAtiva(chave)}
                  className={`bh-tab-btn ${
                    abaAtiva === chave ? 'bh-tab-btn-active' : ''
                  }`}
                >
                  {rotulo}
                </button>
              ))}
            </div>

            {abaAtiva === 'geral' ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {/* Linha do Tempo */}
                <div className="rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-subtle)] p-3">
                  <h3 className="text-xs font-bold text-[var(--bh-text-primary)] mb-3">
                    Linha do Tempo
                  </h3>
                  <ol className="relative space-y-2.5 text-xs border-l-2 border-slate-200 ml-1.5 pl-3.5">
                    {LINHA_DO_TEMPO.map((item) => (
                      <li key={item.data} className="relative">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ring-4 absolute -left-[1.18rem] top-1 ${item.corPonto}`}
                        />
                        <p className="text-[10px] font-semibold text-[var(--bh-text-muted)] tabular-nums">
                          {item.data}
                        </p>
                        <p className="font-semibold text-[var(--bh-text-primary)]">
                          {item.evento}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Mapa de Coleta */}
                <div className="rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-subtle)] p-3 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-[var(--bh-text-primary)] mb-2">
                      Mapa de Coleta
                    </h3>
                    <div className="h-32 rounded-lg border border-slate-200 bg-gradient-to-br from-emerald-50 via-teal-50/70 to-sky-50 flex flex-col items-center justify-center text-center p-3">
                      <span className="text-lg mb-1" aria-hidden="true">
                        📍
                      </span>
                      <p className="text-xs font-bold text-[var(--bh-text-primary)]">
                        Bagé - RS
                      </p>
                      <p className="text-[11px] text-[var(--bh-text-muted)] tabular-nums mt-0.5">
                        Lat: -31.3297 • Lon: -54.1056
                      </p>
                      <span className="mt-2 inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Ponto de Coleta BAG
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navegar('pesquisa-avancada')}
                    className="mt-2.5 text-[11px] font-semibold text-[var(--bh-brand-accent)] hover:underline text-left cursor-pointer"
                  >
                    Ver coordenadas na pesquisa →
                  </button>
                </div>

                {/* Planilhas Oficiais */}
                <div className="rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-subtle)] p-3 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-[var(--bh-text-primary)] mb-2.5">
                      Planilhas Oficiais
                    </h3>
                    <ul className="space-y-2">
                      {PLANILHAS_OFICIAIS.map((plan) => (
                        <li
                          key={plan.titulo}
                          className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bh-bg-surface)] border border-[var(--bh-border-subtle)] p-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[var(--bh-text-primary)] truncate">
                              {plan.titulo}
                            </p>
                            <p className="text-[10px] text-[var(--bh-text-muted)] truncate">
                              {plan.subtitulo}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => navegar('planilhas')}
                            title={`Baixar ${plan.titulo}`}
                            aria-label={`Baixar ${plan.titulo}`}
                            className="text-sky-700 hover:text-sky-900 font-bold text-xs px-1.5 cursor-pointer shrink-0"
                          >
                            ⬇
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-subtle)] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="max-w-xl">
                  <p className="font-bold text-[var(--bh-text-primary)] text-sm">
                    {RESUMO_ABAS[abaAtiva].titulo}
                  </p>
                  <p className="text-[var(--bh-text-secondary)] mt-1 leading-relaxed">
                    {RESUMO_ABAS[abaAtiva].descricao}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navegar(RESUMO_ABAS[abaAtiva].modulo)}
                  className="bh-btn bh-btn-sm bh-btn-primary shrink-0"
                >
                  {RESUMO_ABAS[abaAtiva].acao}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Coluna Direita: Assistente de Pesquisa - IA */}
        <aside
          aria-label="Assistente de Pesquisa - IA"
          className="xl:col-span-4 bh-panel p-4 flex flex-col justify-between min-h-[30rem]"
        >
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--bh-border-subtle)]">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-base">
                  🤖
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[var(--bh-text-primary)] leading-tight">
                    Assistente de Pesquisa - IA
                  </h2>
                  <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                    <span>Online · Acervo BAG &amp; Herbário</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navegar('assistente-ia')}
                className="text-[11px] font-semibold text-[var(--bh-brand-accent)] hover:underline cursor-pointer"
              >
                Expandir
              </button>
            </div>

            <div className="space-y-2.5 max-h-[24rem] overflow-y-auto pr-1">
              {mensagensChat.map((msg) => {
                const ehUsuario = msg.autor === 'usuario';
                return (
                  <div
                    key={msg.id}
                    className={`rounded-xl p-3 text-xs leading-relaxed ${
                      ehUsuario
                        ? 'bg-emerald-50 border border-emerald-200/80 text-slate-900 ml-4'
                        : 'bg-[var(--bh-bg-subtle)] border border-[var(--bh-border-subtle)] text-[var(--bh-text-secondary)] mr-2'
                    }`}
                  >
                    <p>{msg.texto}</p>
                    <p className="text-[10px] text-[var(--bh-text-muted)] text-right mt-1 tabular-nums">
                      {msg.hora}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleEnviarPergunta}
            className="mt-3 pt-3 border-t border-[var(--bh-border-subtle)] flex gap-2"
          >
            <input
              type="text"
              value={perguntaIa}
              onChange={(e) => setPerguntaIa(e.target.value)}
              placeholder="Digite sua pergunta sobre o acervo..."
              className="bh-input flex-1 min-w-0 !min-h-[2.25rem] !py-1.5 !text-xs"
            />
            <button
              type="submit"
              aria-label="Enviar pergunta"
              className="bh-btn bh-btn-sm bh-btn-primary !px-3.5 shrink-0"
            >
              ➤
            </button>
          </form>
        </aside>
      </section>
    </div>
  );
}

export default DashboardPage;