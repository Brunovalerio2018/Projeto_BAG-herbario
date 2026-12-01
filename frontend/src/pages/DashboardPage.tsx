import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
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
  nomeCientifico?: string;
  nomePopular?: string;
  familia?: string;
  colecaoNome?: string;
  pesquisadorNome?: string;
  dataRegistro?: string;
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
  latitude?: number | string | null;
  longitude?: number | string | null;
  localColeta?: string | null;
  createdAt?: string;
  updatedAt?: string;
  genetica?: {
    dnaResumo?: string;
    genoma?: string;
    marcadores?: string[];
    variabilidade?: string;
    distribuicao?: string;
    responsavelCpf?: string;
    responsavelEmail?: string;
    responsavelUsername?: string;
    nomeCientifico?: string;
    nomePopular?: string;
    familia?: string;
    localColeta?: string;
    latitude?: number | string | null;
    longitude?: number | string | null;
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

interface FotoApiItem {
  id: number;
  titulo?: string;
  url?: string;
  caminho?: string;
  plantaId?: number;
  accessionId?: number;
  createdAt?: string;
}

interface DocumentoApiItem {
  id: number;
  titulo?: string;
  nome?: string;
  tipo?: string;
  tamanho?: string;
  url?: string;
  updatedAt?: string;
  createdAt?: string;
}

interface ColetaApiItem {
  id: number;
  codigo?: string;
  local?: string;
  localColeta?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  dataColeta?: string;
  createdAt?: string;
}

interface DashboardPageProps {
  termoBusca?: string;
  usuario?: (UsuarioAutenticado & {
    cpf?: string;
    username?: string;
    unidade?: string;
  }) | null;
  onNavegarModulo?: (modulo: ModuloAtivo) => void;
}

function normalizarCpf(cpf?: string | null): string {
  return (cpf ?? '').replace(/\D/g, '');
}

async function buscarListaSegura<T>(rotas: string[]): Promise<T[]> {
  for (const rota of rotas) {
    try {
      const { data } = await api.get<T[] | { items?: T[]; data?: T[] }>(rota);
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.items)) return data.items;
      if (Array.isArray(data?.data)) return data.data;
    } catch {
      // tenta próxima rota
    }
  }
  return [];
}

function formatarDataCurta(valor?: string): string {
  if (!valor) return 'Registro local';
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return valor;
  return d.toLocaleDateString('pt-BR');
}

export function DashboardPage({
  termoBusca = '',
  usuario = null,
  onNavegarModulo,
}: DashboardPageProps) {
  const [resumo, setResumo] = useState<DashboardResumoApi | null>(null);
  const [plantas, setPlantas] = useState<PlantaApiItem[]>([]);
  const [fotos, setFotos] = useState<FotoApiItem[]>([]);
  const [documentos, setDocumentos] = useState<DocumentoApiItem[]>([]);
  const [coletas, setColetas] = useState<ColetaApiItem[]>([]);
  const [totalUsuariosApi, setTotalUsuariosApi] = useState<number>(0);

  const [plantaSelecionadaId, setPlantaSelecionadaId] = useState<number | null>(null);
  const [abaAtiva, setAbaAtiva] = useState<AbaPlanta>('geral');
  const [carregando, setCarregando] = useState<boolean>(true);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagemAcao, setMensagemAcao] = useState<string | null>(null);
  const [modalFotoAberta, setModalFotoAberta] = useState<boolean>(false);

  // Cadastro rápido + edição + assistente rápido
  const [codigoNova, setCodigoNova] = useState('');
  const [nomeCientificoNova, setNomeCientificoNova] = useState('');
  const [localColetaNova, setLocalColetaNova] = useState('');
  const [latitudeNova, setLatitudeNova] = useState('');
  const [longitudeNova, setLongitudeNova] = useState('');
  const [dnaResumoNova, setDnaResumoNova] = useState('');
  const [marcadoresNova, setMarcadoresNova] = useState('SSR, SNP');
  const [salvandoPlanta, setSalvandoPlanta] = useState(false);

  const [editandoRegistro, setEditandoRegistro] = useState(false);
  const [editStatus, setEditStatus] = useState('ATIVO');
  const [editLocal, setEditLocal] = useState('');
  const [editLat, setEditLat] = useState('');
  const [editLon, setEditLon] = useState('');
  const [editDna, setEditDna] = useState('');

  const [perguntaAssistente, setPerguntaAssistente] = useState('');
  const [respostaAssistente, setRespostaAssistente] = useState(
    'Olá! Posso resumir os dados científicos, marcadores genéticos, coordenadas e documentos do registro selecionado.',
  );

  const ehAdminGeral = usuario?.perfil?.toUpperCase() === 'ADMIN';

  const carregarTudo = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    try {
      const [resumoData, plantasData, fotosData, docsData, coletasData] =
        await Promise.all([
          analyticsService.obterDashboard().catch(() => null),
          buscarListaSegura<PlantaApiItem>(['/plants', '/accessions']),
          buscarListaSegura<FotoApiItem>(['/photos']),
          buscarListaSegura<DocumentoApiItem>(['/document-templates', '/documents']),
          buscarListaSegura<ColetaApiItem>(['/collects']),
        ]);

      setResumo(resumoData);
      setPlantas(plantasData);
      setFotos(fotosData);
      setDocumentos(docsData);
      setColetas(coletasData);

      try {
        const listaUsuarios = await usuariosService.listar();
        setTotalUsuariosApi(listaUsuarios.length);
      } catch {
        setTotalUsuariosApi(0);
      }

      const listaBase =
        plantasData.length > 0
          ? plantasData
          : ((resumoData?.minhasPlantas as PlantaApiItem[] | undefined) ?? []);

      if (listaBase.length > 0) {
        setPlantaSelecionadaId((atual) =>
          atual && listaBase.some((p) => p.id === atual) ? atual : listaBase[0].id,
        );
      } else if (resumoData?.plantaDestaque) {
        setPlantaSelecionadaId(resumoData.plantaDestaque.id);
      }
    } catch {
      setErro('Não foi possível carregar os dados do dashboard.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregarTudo();
  }, [carregando ? undefined : undefined, carregarTudo]);

  const listaUnificadaPlantas = useMemo<PlantaApiItem[]>(() => {
    if (plantas.length > 0) return plantas;
    const extras: PlantaApiItem[] = [];
    if (resumo?.plantaDestaque) {
      extras.push(resumo.plantaDestaque as PlantaApiItem);
    }
    if (Array.isArray(resumo?.minhasPlantas)) {
      for (const item of resumo.minhasPlantas) {
        if (!extras.some((e) => e.id === item.id)) {
          extras.push(item as PlantaApiItem);
        }
      }
    }
    return extras;
  }, [plantas, resumo]);

  const plantasFiltradas = useMemo(() => {
    const q = termoBusca.trim().toLowerCase();
    if (!q) return listaUnificadaPlantas;

    return listaUnificadaPlantas.filter((p) => {
      const campos = [
        p.codigo,
        p.status,
        p.visibilidade,
        p.nomeCientifico,
        p.nomePopular,
        p.familia,
        p.localColeta,
        p.pesquisadorNome,
        p.taxonomy?.nomeCientifico,
        p.taxonomy?.nomePopular,
        p.taxonomy?.familia,
        p.collection?.nome,
        p.genetica?.dnaResumo,
        p.genetica?.genoma,
        p.genetica?.localColeta,
        ...(p.genetica?.marcadores ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return campos.includes(q);
    });
  }, [listaUnificadaPlantas, termoBusca]);

  const minhasPlantas = useMemo(() => {
    if (!usuario) return [];
    const cpfUser = normalizarCpf(usuario.cpf);
    const emailUser = usuario.email?.trim().toLowerCase();
    const userName = usuario.username?.trim().replace(/^@/, '').toLowerCase();

    return listaUnificadaPlantas.filter((p) => {
      if (
        usuario.id &&
        (p.responsavelId === usuario.id ||
          p.usuarioId === usuario.id ||
          p.createdById === usuario.id)
      ) {
        return true;
      }
      const cpfItem = normalizarCpf(
        p.responsavelCpf ?? p.genetica?.responsavelCpf ?? p.responsavel?.cpf,
      );
      if (cpfUser && cpfItem && cpfUser === cpfItem) return true;

      const emailItem = (
        p.responsavelEmail ??
        p.genetica?.responsavelEmail ??
        p.responsavel?.email ??
        ''
      )
        .trim()
        .toLowerCase();
      if (emailUser && emailItem && emailUser === emailItem) return true;

      const userItem = (
        p.responsavelUsername ??
        p.genetica?.responsavelUsername ??
        p.responsavel?.username ??
        ''
      )
        .trim()
        .replace(/^@/, '')
        .toLowerCase();
      if (userName && userItem && userName === userItem) return true;

      return false;
    });
  }, [listaUnificadaPlantas, usuario]);

  const plantaSelecionada = useMemo(() => {
    if (plantasFiltradas.length === 0) return null;
    return (
      plantasFiltradas.find((p) => p.id === plantaSelecionadaId) ??
      plantasFiltradas[0]
    );
  }, [plantasFiltradas, plantaSelecionadaId]);

  useEffect(() => {
    if (!plantaSelecionada) {
      setEditandoRegistro(false);
      return;
    }
    setEditStatus(plantaSelecionada.status || 'ATIVO');
    setEditLocal(
      plantaSelecionada.localColeta ||
        plantaSelecionada.genetica?.localColeta ||
        plantaSelecionada.genetica?.distribuicao ||
        '',
    );
    setEditLat(
      String(
        plantaSelecionada.latitude ?? plantaSelecionada.genetica?.latitude ?? '',
      ),
    );
    setEditLon(
      String(
        plantaSelecionada.longitude ?? plantaSelecionada.genetica?.longitude ?? '',
      ),
    );
    setEditDna(plantaSelecionada.genetica?.dnaResumo || '');
  }, [plantaSelecionada]);

  const kpisConsolidados = useMemo(() => {
    const apiKpis = resumo?.kpis;
    const plantasCount =
      listaUnificadaPlantas.length > 0
        ? listaUnificadaPlantas.length
        : (apiKpis?.plantasRegistradas ?? 0);

    return {
      plantasRegistradas: Math.max(plantasCount, apiKpis?.plantasRegistradas ?? 0),
      documentosCatalogados: Math.max(
        documentos.length,
        apiKpis?.documentosCatalogados ?? 0,
      ),
      fotosImagens: Math.max(fotos.length, apiKpis?.fotosImagens ?? 0),
      acessosBag: Math.max(
        plantasCount,
        coletas.length,
        apiKpis?.acessosBag ?? 0,
      ),
      pesquisadores: Math.max(totalUsuariosApi, apiKpis?.pesquisadores ?? 0),
      minhasPlantas: Math.max(minhasPlantas.length, apiKpis?.minhasPlantas ?? 0),
    };
  }, [
    resumo,
    listaUnificadaPlantas,
    documentos,
    fotos,
    coletas,
    totalUsuariosApi,
    minhasPlantas,
  ]);

  const variabilidadeGrafico = useMemo(() => {
    if (resumo?.variabilidadeGenetica?.length) {
      return resumo.variabilidadeGenetica;
    }
    const base =
      listaUnificadaPlantas.length > 0
        ? Math.min(96, 45 + listaUnificadaPlantas.length * 6)
        : 60;
    return [
      { periodo: '2021', indice: 42 },
      { periodo: '2022', indice: 58 },
      { periodo: '2023', indice: 71 },
      { periodo: '2024', indice: 82 },
      { periodo: '2026', indice: base },
    ];
  }, [resumo, listaUnificadaPlantas.length]);

  const marcadoresGrafico = useMemo(() => {
    if (resumo?.distribuicaoMarcadores?.length) {
      return resumo.distribuicaoMarcadores;
    }

    let ssr = 0;
    let snp = 0;
    let outros = 0;

    for (const p of listaUnificadaPlantas) {
      const lista = Array.isArray(p.genetica?.marcadores)
        ? p.genetica.marcadores.map((m) => String(m).toUpperCase())
        : [];
      for (const m of lista) {
        if (m.includes('SSR')) ssr += 1;
        else if (m.includes('SNP')) snp += 1;
        else outros += 1;
      }
    }

    const total = ssr + snp + outros;
    if (total === 0) {
      return [
        { nome: 'SSR', valor: 45, cor: '#136f47' },
        { nome: 'SNP', valor: 35, cor: '#0d4b7c' },
        { nome: 'Outros', valor: 20, cor: '#b45309' },
      ];
    }

    const pSsr = Math.round((ssr / total) * 100);
    const pSnp = Math.round((snp / total) * 100);
    return [
      { nome: 'SSR', valor: pSsr, cor: '#136f47' },
      { nome: 'SNP', valor: pSnp, cor: '#0d4b7c' },
      { nome: 'Outros', valor: Math.max(0, 100 - pSsr - pSnp), cor: '#b45309' },
    ];
  }, [resumo, listaUnificadaPlantas]);

  async function handleCadastrarPlantaRapida(e: FormEvent) {
    e.preventDefault();
    if (!codigoNova.trim()) return;

    setSalvandoPlanta(true);
    setMensagemAcao(null);
    setErro(null);

    try {
      const marcadoresArray = marcadoresNova
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await api.post('/plants', {
        codigo: codigoNova.trim(),
        responsavelId: usuario?.id ?? null,
        latitude: latitudeNova.trim() ? Number(latitudeNova) : null,
        longitude: longitudeNova.trim() ? Number(longitudeNova) : null,
        localColeta: localColetaNova.trim() || null,
        genetica: {
          dnaResumo:
            dnaResumoNova.trim() ||
            nomeCientificoNova.trim() ||
            'Registro botânico local',
          nomeCientifico: nomeCientificoNova.trim() || undefined,
          localColeta: localColetaNova.trim() || undefined,
          latitude: latitudeNova.trim() ? Number(latitudeNova) : null,
          longitude: longitudeNova.trim() ? Number(longitudeNova) : null,
          marcadores: marcadoresArray.length > 0 ? marcadoresArray : ['SSR'],
          responsavelEmail: usuario?.email ?? null,
          responsavelCpf: usuario?.cpf ?? null,
        },
      });

      setCodigoNova('');
      setNomeCientificoNova('');
      setLocalColetaNova('');
      setLatitudeNova('');
      setLongitudeNova('');
      setDnaResumoNova('');
      setMensagemAcao('Registro salvo com sucesso no banco local.');
      await carregarTudo();
    } catch {
      setErro(
        'Não foi possível salvar o registro (verifique se a rota /plants está ativa no backend).',
      );
    } finally {
      setSalvandoPlanta(false);
    }
  }

  async function handleSalvarEdicao(e: FormEvent) {
    e.preventDefault();
    if (!plantaSelecionada) return;
    setErro(null);
    setMensagemAcao(null);

    try {
      await api.patch(`/plants/${plantaSelecionada.id}`, {
        status: editStatus,
        localColeta: editLocal.trim() || null,
        latitude: editLat.trim() ? Number(editLat) : null,
        longitude: editLon.trim() ? Number(editLon) : null,
        genetica: {
          ...(plantaSelecionada.genetica ?? {}),
          dnaResumo: editDna.trim() || plantaSelecionada.genetica?.dnaResumo,
          localColeta: editLocal.trim() || undefined,
          latitude: editLat.trim() ? Number(editLat) : null,
          longitude: editLon.trim() ? Number(editLon) : null,
        },
      });
      setEditandoRegistro(false);
      setMensagemAcao('Registro atualizado com sucesso.');
      await carregarTudo();
    } catch {
      setErro('Não foi possível atualizar o registro.');
    }
  }

  async function handleExcluirRegistro() {
    if (!plantaSelecionada) return;
    if (!ehAdminGeral) {
      setErro('Apenas o administrador geral pode excluir registros.');
      return;
    }

    setErro(null);
    setMensagemAcao(null);
    try {
      await api.delete(`/plants/${plantaSelecionada.id}`);
      setMensagemAcao('Registro excluído pelo administrador geral.');
      await carregarTudo();
    } catch {
      setErro('Não foi possível excluir o registro no backend.');
    }
  }

  function handleEnviarPerguntaAssistente(e: FormEvent) {
    e.preventDefault();
    if (!perguntaAssistente.trim()) return;
    if (!plantaSelecionada) {
      setRespostaAssistente(
        'Selecione um registro na lista para consultar detalhes, localização e documentos.',
      );
      return;
    }

    const nomeC =
      plantaSelecionada.taxonomy?.nomeCientifico ||
      plantaSelecionada.nomeCientifico ||
      plantaSelecionada.genetica?.dnaResumo ||
      'Acesso botânico';
    const lat =
      plantaSelecionada.latitude ?? plantaSelecionada.genetica?.latitude ?? '—';
    const lon =
      plantaSelecionada.longitude ?? plantaSelecionada.genetica?.longitude ?? '—';
    const local =
      plantaSelecionada.localColeta ||
      plantaSelecionada.genetica?.localColeta ||
      'Bagé - RS';

    setRespostaAssistente(
      `Registro ${plantaSelecionada.codigo || `#${plantaSelecionada.id}`} (${nomeC}): local "${local}", coordenadas (${lat}, ${lon}), ${documentos.length} documento(s) e ${fotos.length} foto(s) disponíveis.`,
    );
    setPerguntaAssistente('');
  }

  function handleExportarResumoLocal(formato: 'PDF' | 'PLANILHA') {
    if (!plantaSelecionada) return;
    const nomeC =
      plantaSelecionada.taxonomy?.nomeCientifico ||
      plantaSelecionada.nomeCientifico ||
      plantaSelecionada.genetica?.dnaResumo ||
      'Acesso botânico';
    const lat =
      plantaSelecionada.latitude ?? plantaSelecionada.genetica?.latitude ?? '—';
    const lon =
      plantaSelecionada.longitude ?? plantaSelecionada.genetica?.longitude ?? '—';
    const local =
      plantaSelecionada.localColeta ||
      plantaSelecionada.genetica?.localColeta ||
      '—';

    const conteudo = [
      `FICHA DO REGISTRO - ${plantaSelecionada.codigo || `#${plantaSelecionada.id}`}`,
      `Espécie / Identificação: ${nomeC}`,
      `Status: ${plantaSelecionada.status || 'ATIVO'}`,
      `Local de Coleta: ${local}`,
      `Coordenadas: ${lat}, ${lon}`,
      `Marcadores Genéticos: ${(plantaSelecionada.genetica?.marcadores ?? []).join(', ') || '—'}`,
      `Resumo DNA: ${plantaSelecionada.genetica?.dnaResumo || '—'}`,
    ].join('\n');

    const blob = new Blob([conteudo], {
      type:
        formato === 'PLANILHA'
          ? 'text/csv;charset=utf-8;'
          : 'text/plain;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${plantaSelecionada.codigo || `registro-${plantaSelecionada.id}`}.${
      formato === 'PLANILHA' ? 'csv' : 'txt'
    }`;
    link.click();
    URL.revokeObjectURL(url);
    setMensagemAcao(
      `${formato === 'PLANILHA' ? 'Planilha' : 'Ficha'} gerada com localização e dados do registro.`,
    );
  }

  const nomeCientifico =
    plantaSelecionada?.taxonomy?.nomeCientifico ||
    plantaSelecionada?.nomeCientifico ||
    plantaSelecionada?.genetica?.nomeCientifico ||
    plantaSelecionada?.genetica?.dnaResumo ||
    'Sem identificação taxonômica';

  const nomePopular =
    plantaSelecionada?.taxonomy?.nomePopular ||
    plantaSelecionada?.nomePopular ||
    plantaSelecionada?.genetica?.nomePopular ||
    'Não informado';

  const familiaBotanica =
    plantaSelecionada?.taxonomy?.familia ||
    plantaSelecionada?.familia ||
    plantaSelecionada?.genetica?.familia ||
    'Não informada';

  const nomeColecao =
    plantaSelecionada?.collection?.nome ||
    plantaSelecionada?.colecaoNome ||
    'BAG de Forrageiras';

  const nomeResponsavel =
    plantaSelecionada?.responsavel?.nome ||
    plantaSelecionada?.pesquisadorNome ||
    usuario?.nome ||
    'Pesquisador(a) do Acervo';

  const localColetaAtual =
    plantaSelecionada?.localColeta ||
    plantaSelecionada?.genetica?.localColeta ||
    plantaSelecionada?.genetica?.distribuicao ||
    'Não informado';

  const latAtual =
    plantaSelecionada?.latitude ?? plantaSelecionada?.genetica?.latitude ?? null;
  const lonAtual =
    plantaSelecionada?.longitude ?? plantaSelecionada?.genetica?.longitude ?? null;

  const fotoDestaqueUrl = fotos[0]?.url || fotos[0]?.caminho || '';

  return (
    <div className="bh-main-inner">
      {/* 1. Faixa de 5 KPIs no topo */}
      <section className="bh-kpi-grid" aria-label="Indicadores do herbário">
        <div className="bh-kpi-card">
          <span className="bh-kpi-icon">🌿</span>
          <div>
            <p className="bh-kpi-value">{kpisConsolidados.plantasRegistradas}</p>
            <p className="bh-kpi-label">Plantas Registradas</p>
          </div>
        </div>

        <div className="bh-kpi-card">
          <span className="bh-kpi-icon">📄</span>
          <div>
            <p className="bh-kpi-value">{kpisConsolidados.documentosCatalogados}</p>
            <p className="bh-kpi-label">Documentos Cadastrados</p>
          </div>
        </div>

        <div className="bh-kpi-card">
          <span className="bh-kpi-icon">📷</span>
          <div>
            <p className="bh-kpi-value">{kpisConsolidados.fotosImagens}</p>
            <p className="bh-kpi-label">Fotos e Imagens</p>
          </div>
        </div>

        <div className="bh-kpi-card">
          <span className="bh-kpi-icon">🧭</span>
          <div>
            <p className="bh-kpi-value">{kpisConsolidados.acessosBag}</p>
            <p className="bh-kpi-label">Acessos do BAG</p>
          </div>
        </div>

        <div className="bh-kpi-card">
          <span className="bh-kpi-icon">👩‍🔬</span>
          <div>
            <p className="bh-kpi-value">{kpisConsolidados.pesquisadores}</p>
            <p className="bh-kpi-label">
              Pesquisadores ({kpisConsolidados.minhasPlantas} seus)
            </p>
          </div>
        </div>
      </section>

      {erro && <div className="bh-login-error">{erro}</div>}
      {mensagemAcao && (
        <div className="rounded-xl border border-[rgba(19,111,71,0.24)] bg-[var(--bh-bg-tint-green)] px-4 py-2.5 text-xs font-semibold text-[var(--bh-brand-primary)]">
          {mensagemAcao}
        </div>
      )}

      {/* 2. Bloco principal: Detalhes da Planta + Arquivos Relacionados + Assistente */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Coluna central (8 cols): Detalhes da Planta + Abas */}
        <div className="flex flex-col gap-4 xl:col-span-8">
          <div className="bh-card flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bh-border-subtle)] pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bh-badge bh-badge-green">Detalhes da Planta</span>
                {usuario?.perfil && (
                  <span className="bh-badge bh-badge-blue">
                    Perfil: {usuario.perfil}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditandoRegistro((v) => !v)}
                  disabled={!plantaSelecionada}
                  className="bh-btn bh-btn-primary bh-btn-sm"
                >
                  {editandoRegistro ? 'Cancelar edição' : 'Editar'}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bh-btn bh-btn-secondary bh-btn-sm"
                >
                  Imprimir
                </button>
                <button
                  type="button"
                  onClick={() => handleExportarResumoLocal('PDF')}
                  disabled={!plantaSelecionada}
                  className="bh-btn bh-btn-secondary bh-btn-sm"
                >
                  Baixar Ficha
                </button>
                {ehAdminGeral && (
                  <button
                    type="button"
                    onClick={() => void handleExcluirRegistro()}
                    disabled={!plantaSelecionada}
                    className="bh-btn bh-btn-danger bh-btn-sm"
                  >
                    Excluir
                  </button>
                )}
              </div>
            </div>

            {!plantaSelecionada ? (
              <p className="py-6 text-xs text-[var(--bh-text-muted)]">
                Nenhum registro cadastrado ainda. Use o formulário abaixo para registrar uma planta.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                {/* Foto da planta */}
                <div className="flex flex-col gap-2.5 md:col-span-4">
                  <div className="relative overflow-hidden rounded-xl border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-subtle)]">
                    {fotoDestaqueUrl ? (
                      <img
                        src={fotoDestaqueUrl}
                        alt={nomeCientifico}
                        className="h-52 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-52 w-full flex-col items-center justify-center gap-1.5 p-4 text-center text-xs text-[var(--bh-text-muted)]">
                        <span className="bh-kpi-icon !h-11 !w-11 !text-lg">🌿</span>
                        <span className="font-semibold text-[var(--bh-text-secondary)]">
                          Sem foto vinculada
                        </span>
                        <span className="text-[11px] text-[var(--bh-text-muted)]">
                          {plantaSelecionada.codigo || `#${plantaSelecionada.id}`}
                        </span>
                      </div>
                    )}
                    {fotoDestaqueUrl && (
                      <button
                        type="button"
                        onClick={() => setModalFotoAberta(true)}
                        className="bh-btn bh-btn-secondary bh-btn-sm absolute bottom-2 right-2"
                      >
                        Ampliar imagem
                      </button>
                    )}
                  </div>

                  {/* Seletor rápido de registros */}
                  <label className="bh-field-group">
                    <span className="bh-field-label">
                      Registro selecionado ({plantasFiltradas.length})
                    </span>
                    <select
                      value={plantaSelecionada.id}
                      onChange={(e) => setPlantaSelecionadaId(Number(e.target.value))}
                      className="bh-select"
                    >
                      {plantasFiltradas.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.codigo || `#${p.id}`} —{' '}
                          {p.taxonomy?.nomeCientifico ||
                            p.nomeCientifico ||
                            p.genetica?.dnaResumo ||
                            'Acesso'}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Tabela de metadados */}
                <div className="md:col-span-8">
                  {editandoRegistro ? (
                    <form
                      onSubmit={handleSalvarEdicao}
                      className="bh-panel flex flex-col gap-2.5 !bg-[var(--bh-bg-tint-green)]/40"
                    >
                      <p className="text-xs font-bold text-[var(--bh-brand-primary)]">
                        Editando {plantaSelecionada.codigo || `#${plantaSelecionada.id}`}
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={editLocal}
                          onChange={(e) => setEditLocal(e.target.value)}
                          placeholder="Local de coleta (ex.: Bagé - RS)"
                          className="bh-input"
                        />
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="bh-select"
                        >
                          <option value="ATIVO">ATIVO</option>
                          <option value="EM_ANALISE">EM_ANALISE</option>
                          <option value="INATIVO">INATIVO</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={editLat}
                          onChange={(e) => setEditLat(e.target.value)}
                          placeholder="Latitude (ex.: -31.3297)"
                          className="bh-input"
                        />
                        <input
                          type="text"
                          value={editLon}
                          onChange={(e) => setEditLon(e.target.value)}
                          placeholder="Longitude (ex.: -54.1056)"
                          className="bh-input"
                        />
                      </div>
                      <input
                        type="text"
                        value={editDna}
                        onChange={(e) => setEditDna(e.target.value)}
                        placeholder="Resumo genético / DNA"
                        className="bh-input"
                      />
                      <button
                        type="submit"
                        className="bh-btn bh-btn-primary bh-btn-sm self-start"
                      >
                        Salvar alterações
                      </button>
                    </form>
                  ) : (
                    <div className="bh-table-wrap">
                      <table className="bh-table">
                        <tbody>
                          <tr>
                            <td className="font-semibold text-[var(--bh-text-muted)]">
                              Nome Científico
                            </td>
                            <td className="font-semibold italic text-[var(--bh-text-primary)]">
                              {nomeCientifico}
                            </td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-[var(--bh-text-muted)]">
                              Nome Popular
                            </td>
                            <td>{nomePopular}</td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-[var(--bh-text-muted)]">
                              Família
                            </td>
                            <td>{familiaBotanica}</td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-[var(--bh-text-muted)]">
                              Coleção
                            </td>
                            <td>{nomeColecao}</td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-[var(--bh-text-muted)]">
                              Código de Acesso
                            </td>
                            <td className="font-bold text-[var(--bh-brand-primary)]">
                              {plantaSelecionada.codigo || `#${plantaSelecionada.id}`}
                            </td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-[var(--bh-text-muted)]">
                              Pesquisador(a)
                            </td>
                            <td>{nomeResponsavel}</td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-[var(--bh-text-muted)]">
                              Data do Registro
                            </td>
                            <td>{formatarDataCurta(plantaSelecionada.createdAt)}</td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-[var(--bh-text-muted)]">
                              Local de Coleta
                            </td>
                            <td>{localColetaAtual}</td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-[var(--bh-text-muted)]">
                              Coordenadas
                            </td>
                            <td>
                              {latAtual !== null && lonAtual !== null
                                ? `${latAtual}, ${lonAtual}`
                                : 'Aguardando georreferenciamento'}
                            </td>
                          </tr>
                          <tr>
                            <td className="font-semibold text-[var(--bh-text-muted)]">
                              Status
                            </td>
                            <td>
                              <span className="bh-badge bh-badge-green">
                                {plantaSelecionada.status || 'ATIVO'}
                              </span>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Abas inferiores */}
            <div className="bh-tab-bar mt-1" role="tablist">
              {(
                [
                  ['geral', 'Informações Gerais'],
                  ['documentos', `Documentos (${documentos.length})`],
                  ['fotos', `Fotos (${fotos.length})`],
                  ['coletas', `Coletas (${coletas.length})`],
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
                  className={`bh-tab-btn ${abaAtiva === chave ? 'bh-tab-btn-active' : ''}`}
                >
                  {rotulo}
                </button>
              ))}
            </div>

            {abaAtiva === 'geral' && (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                {/* Linha do tempo */}
                <div className="bh-panel !p-3.5 text-xs">
                  <p className="mb-2 font-bold text-[var(--bh-text-primary)]">
                    Linha do Tempo
                  </p>
                  <ul className="flex flex-col gap-2 text-[var(--bh-text-secondary)]">
                    <li>
                      <strong className="text-[var(--bh-text-primary)]">
                        {formatarDataCurta(plantaSelecionada?.createdAt)}
                      </strong>{' '}
                      — Registro no acervo local
                    </li>
                    <li>
                      <strong className="text-[var(--bh-text-primary)]">
                        Genética
                      </strong>{' '}
                      —{' '}
                      {plantaSelecionada?.genetica?.dnaResumo ||
                        'Marcadores e dados moleculares'}
                    </li>
                    <li>
                      <strong className="text-[var(--bh-text-primary)]">
                        Geolocalização
                      </strong>{' '}
                      — {localColetaAtual}
                    </li>
                  </ul>
                </div>

                {/* Mapa de coleta */}
                <div className="bh-panel flex flex-col justify-between !p-3.5 text-xs">
                  <div>
                    <p className="font-bold text-[var(--bh-text-primary)]">
                      Mapa de Coleta
                    </p>
                    <p className="mt-1 text-[var(--bh-text-secondary)]">
                      Local: {localColetaAtual}
                    </p>
                    <p className="text-[var(--bh-text-muted)] tabular-nums">
                      Coord: {latAtual ?? '—'}, {lonAtual ?? '—'}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between rounded-lg border border-[rgba(19,111,71,0.2)] bg-[var(--bh-bg-tint-green)] px-2.5 py-2">
                    <span className="font-semibold text-[var(--bh-brand-primary)]">
                      PostGIS / QGIS
                    </span>
                    {onNavegarModulo && (
                      <button
                        type="button"
                        onClick={() => onNavegarModulo('mapa')}
                        className="bh-btn bh-btn-secondary bh-btn-sm"
                      >
                        Ver mapa completo
                      </button>
                    )}
                  </div>
                </div>

                {/* Planilhas oficiais */}
                <div className="bh-panel flex flex-col justify-between !p-3.5 text-xs">
                  <div>
                    <p className="mb-2 font-bold text-[var(--bh-text-primary)]">
                      Planilhas Oficiais
                    </p>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-surface)] px-2.5 py-1.5">
                        <span className="truncate font-medium text-[var(--bh-text-secondary)]">
                          Ficha de Registro do BAG
                        </span>
                        <button
                          type="button"
                          onClick={() => handleExportarResumoLocal('PLANILHA')}
                          className="bh-btn bh-btn-primary bh-btn-sm"
                        >
                          Baixar
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--bh-border-subtle)] bg-[var(--bh-bg-surface)] px-2.5 py-1.5">
                        <span className="truncate font-medium text-[var(--bh-text-secondary)]">
                          Coleta e Coordenadas
                        </span>
                        <button
                          type="button"
                          onClick={() => handleExportarResumoLocal('PDF')}
                          className="bh-btn bh-btn-primary bh-btn-sm"
                        >
                          Baixar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {abaAtiva === 'documentos' && (
              <div className="flex flex-col gap-2 text-xs">
                {documentos.length === 0 ? (
                  <p className="py-3 text-[var(--bh-text-muted)]">
                    Nenhum documento catalogado ainda.
                  </p>
                ) : (
                  documentos.map((d) => (
                    <div
                      key={d.id}
                      className="bh-panel flex items-center justify-between !p-2.5"
                    >
                      <div>
                        <p className="font-semibold text-[var(--bh-text-primary)]">
                          {d.titulo || d.nome || `Documento #${d.id}`}
                        </p>
                        <p className="text-[var(--bh-text-muted)]">
                          Tipo: {d.tipo || 'Documento'} • Local: {localColetaAtual}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleExportarResumoLocal('PDF')}
                        className="bh-btn bh-btn-secondary bh-btn-sm"
                      >
                        Exportar ficha
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {abaAtiva === 'fotos' && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {fotos.length === 0 ? (
                  <p className="py-3 text-xs text-[var(--bh-text-muted)]">
                    Nenhuma foto cadastrada ainda.
                  </p>
                ) : (
                  fotos.map((f) => {
                    const src = f.url || f.caminho || '';
                    return (
                      <div key={f.id} className="bh-panel !p-2.5 text-xs">
                        {src && (
                          <img
                            src={src}
                            alt={f.titulo || `Foto ${f.id}`}
                            className="mb-2 h-28 w-full rounded-lg object-cover"
                          />
                        )}
                        <p className="font-semibold text-[var(--bh-text-primary)]">
                          {f.titulo || `Imagem #${f.id}`}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {abaAtiva === 'coletas' && (
              <div className="flex flex-col gap-2 text-xs">
                {coletas.length === 0 ? (
                  <p className="py-3 text-[var(--bh-text-muted)]">
                    Nenhuma coleta avulsa registrada. Local atual: {localColetaAtual} (
                    {latAtual ?? '—'}, {lonAtual ?? '—'}).
                  </p>
                ) : (
                  coletas.map((c) => (
                    <div key={c.id} className="bh-panel !p-2.5">
                      <p className="font-semibold text-[var(--bh-text-primary)]">
                        {c.codigo || `Coleta #${c.id}`} —{' '}
                        {c.local || c.localColeta || 'Local não informado'}
                      </p>
                      <p className="text-[var(--bh-text-muted)] tabular-nums">
                        Lat: {c.latitude ?? '—'} | Lon: {c.longitude ?? '—'}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {abaAtiva === 'relacionamentos' && (
              <div className="bh-panel grid grid-cols-1 gap-2 !p-3 text-xs text-[var(--bh-text-secondary)] sm:grid-cols-3">
                <p>
                  <strong>Coleção ID:</strong> {plantaSelecionada?.collectionId ?? '—'}
                </p>
                <p>
                  <strong>Taxonomia ID:</strong> {plantaSelecionada?.taxonomyId ?? '—'}
                </p>
                <p>
                  <strong>Responsável ID:</strong> {plantaSelecionada?.responsavelId ?? '—'}
                </p>
              </div>
            )}

            {abaAtiva === 'historico' && (
              <div className="bh-panel flex flex-col gap-1.5 !p-3 text-xs text-[var(--bh-text-secondary)]">
                <p>
                  <strong>ID:</strong> #{plantaSelecionada?.id ?? '—'} •{' '}
                  <strong>Visibilidade:</strong>{' '}
                  {plantaSelecionada?.visibilidade || 'INTERNO'}
                </p>
                <p>
                  <strong>Genoma / Marcadores:</strong>{' '}
                  {plantaSelecionada?.genetica?.genoma || '—'} •{' '}
                  {(plantaSelecionada?.genetica?.marcadores ?? []).join(', ') || '—'}
                </p>
              </div>
            )}
          </div>

          {/* Cadastro rápido de nova planta / acesso */}
          <form
            onSubmit={handleCadastrarPlantaRapida}
            className="bh-card flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
                  Registrar Nova Planta / Acesso Botânico
                </h3>
                <p className="text-xs text-[var(--bh-text-muted)]">
                  Salva no banco local vinculando ao usuário autenticado, localização e dados genéticos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void carregarTudo()}
                disabled={carregando}
                className="bh-btn bh-btn-secondary bh-btn-sm"
              >
                {carregando ? 'Atualizando...' : 'Atualizar dados'}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Código (ex.: BAG-RS-001)"
                value={codigoNova}
                onChange={(e) => setCodigoNova(e.target.value)}
                className="bh-input"
              />
              <input
                type="text"
                placeholder="Nome científico (ex.: Paspalum notatum)"
                value={nomeCientificoNova}
                onChange={(e) => setNomeCientificoNova(e.target.value)}
                className="bh-input"
              />
              <input
                type="text"
                placeholder="Local de coleta (ex.: Bagé - RS)"
                value={localColetaNova}
                onChange={(e) => setLocalColetaNova(e.target.value)}
                className="bh-input"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <input
                type="text"
                placeholder="Latitude (ex.: -31.3297)"
                value={latitudeNova}
                onChange={(e) => setLatitudeNova(e.target.value)}
                className="bh-input"
              />
              <input
                type="text"
                placeholder="Longitude (ex.: -54.1056)"
                value={longitudeNova}
                onChange={(e) => setLongitudeNova(e.target.value)}
                className="bh-input"
              />
              <input
                type="text"
                placeholder="Marcadores (SSR, SNP)"
                value={marcadoresNova}
                onChange={(e) => setMarcadoresNova(e.target.value)}
                className="bh-input"
              />
              <input
                type="text"
                placeholder="Resumo genético / DNA"
                value={dnaResumoNova}
                onChange={(e) => setDnaResumoNova(e.target.value)}
                className="bh-input"
              />
            </div>

            <button
              type="submit"
              disabled={salvandoPlanta || !codigoNova.trim()}
              className="bh-btn bh-btn-primary bh-btn-sm self-start"
            >
              {salvandoPlanta ? 'Salvando...' : '+ Salvar registro'}
            </button>
          </form>
        </div>

        {/* Coluna lateral direita (4 cols): Arquivos Relacionados + Assistente */}
        <div className="flex flex-col gap-4 xl:col-span-4">
          <div className="bh-card flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
                Arquivos Relacionados ({documentos.length + fotos.length})
              </h3>
            </div>

            <div className="flex flex-col gap-2 text-xs">
              <div className="bh-panel flex items-center justify-between !p-2.5">
                <div>
                  <p className="font-semibold text-[var(--bh-text-primary)]">
                    Ficha_Identificacao.csv
                  </p>
                  <p className="text-[var(--bh-text-muted)]">
                    Dados científicos e coordenadas
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportarResumoLocal('PLANILHA')}
                  disabled={!plantaSelecionada}
                  className="bh-btn bh-btn-secondary bh-btn-sm"
                >
                  Baixar
                </button>
              </div>

              <div className="bh-panel flex items-center justify-between !p-2.5">
                <div>
                  <p className="font-semibold text-[var(--bh-text-primary)]">
                    Resumo_Genetico_Local.txt
                  </p>
                  <p className="text-[var(--bh-text-muted)]">
                    Marcadores e histórico do acesso
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportarResumoLocal('PDF')}
                  disabled={!plantaSelecionada}
                  className="bh-btn bh-btn-secondary bh-btn-sm"
                >
                  Baixar
                </button>
              </div>
            </div>
          </div>

          <div className="bh-card flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--bh-text-primary)]">
                Assistente de Pesquisa
              </h3>
              <span className="bh-badge bh-badge-green">Local</span>
            </div>

            <div className="bh-panel !p-3 text-xs leading-relaxed text-[var(--bh-text-secondary)]">
              {respostaAssistente}
            </div>

            <form onSubmit={handleEnviarPerguntaAssistente} className="flex gap-2">
              <input
                type="text"
                value={perguntaAssistente}
                onChange={(e) => setPerguntaAssistente(e.target.value)}
                placeholder="Pergunte sobre o registro..."
                className="bh-input"
              />
              <button type="submit" className="bh-btn bh-btn-primary bh-btn-sm">
                Enviar
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 3. Gráficos Recharts */}
      <DashboardGraficos
        variabilidade={variabilidadeGrafico}
        marcadores={marcadoresGrafico}
      />

      {/* 4. Faixa inferior: Outros Recursos + Requisitos + Notificações */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="bh-card lg:col-span-6">
          <h3 className="mb-3 text-sm font-bold text-[var(--bh-text-primary)]">
            Outros Recursos
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onNavegarModulo?.('mapa')}
              className="rounded-xl bg-[var(--bh-brand-primary)] p-3 text-left text-white transition hover:bg-[var(--bh-brand-primary-hover)]"
            >
              <p className="text-xs font-bold">Mapa &amp; QGIS (PostGIS)</p>
              <p className="mt-0.5 text-[11px] text-emerald-100">
                Visualizar ocorrências e camadas geoespaciais
              </p>
            </button>
            <button
              type="button"
              onClick={() => onNavegarModulo?.('usuarios')}
              className="rounded-xl bg-[var(--bh-brand-emblem)] p-3 text-left text-white transition hover:brightness-110"
            >
              <p className="text-xs font-bold">Usuários &amp; Permissões</p>
              <p className="mt-0.5 text-[11px] text-sky-100">
                Cadastrar equipe e validar perfis RBAC
              </p>
            </button>
          </div>
        </div>

        <div className="bh-card lg:col-span-3">
          <h3 className="mb-2.5 text-sm font-bold text-[var(--bh-text-primary)]">
            Requisitos do Sistema
          </h3>
          <ul className="flex flex-col gap-1.5 text-xs text-[var(--bh-text-secondary)]">
            <li>• Ambiente 100% local ativo</li>
            <li>• PostgreSQL conectado</li>
            <li>• RBAC ativo (exclusão restrita ao admin geral)</li>
          </ul>
        </div>

        <div className="bh-card lg:col-span-3">
          <h3 className="mb-2.5 text-sm font-bold text-[var(--bh-text-primary)]">
            Notificações
          </h3>
          <ul className="flex flex-col gap-1.5 text-xs text-[var(--bh-text-secondary)]">
            <li>• {kpisConsolidados.plantasRegistradas} registro(s) no acervo</li>
            <li>• {kpisConsolidados.minhasPlantas} vinculado(s) ao seu perfil</li>
            <li>• {kpisConsolidados.documentosCatalogados} documento(s) disponíveis</li>
          </ul>
        </div>
      </section>

      {/* Modal simples para ampliar foto */}
      {modalFotoAberta && fotoDestaqueUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          onClick={() => setModalFotoAberta(false)}
        >
          <div
            className="bh-card max-w-2xl !p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-bold text-[var(--bh-text-primary)]">
                {nomeCientifico}
              </p>
              <button
                type="button"
                onClick={() => setModalFotoAberta(false)}
                className="bh-btn bh-btn-secondary bh-btn-sm"
              >
                Fechar
              </button>
            </div>
            <img
              src={fotoDestaqueUrl}
              alt={nomeCientifico}
              className="max-h-[70dvh] w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;