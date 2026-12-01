import api from '../config/api';

export interface VariabilidadePonto {
  periodo: string;
  indice: number;
}

export interface MarcadorDistribuicao {
  nome: string;
  valor: number;
  cor: string;
}

export interface DashboardResumoApi {
  usuarioVinculado: {
    id?: number;
    nome?: string;
    email?: string;
    cpf?: string;
    username?: string;
    perfil?: string;
  } | null;
  kpis: {
    plantasRegistradas: number;
    documentosCatalogados: number;
    fotosImagens: number;
    acessosBag: number;
    pesquisadores: number;
    minhasPlantas: number;
  };
  variabilidadeGenetica: VariabilidadePonto[];
  distribuicaoMarcadores: MarcadorDistribuicao[];
  plantaDestaque: {
    id: number;
    codigo: string;
    status: string;
    visibilidade: string;
    genetica: Record<string, unknown> | null;
  } | null;
  minhasPlantas: {
    id: number;
    codigo: string;
    status: string;
    visibilidade: string;
    genetica: Record<string, unknown> | null;
  }[];
}

const CORES_PADRAO = ['#136f47', '#0d4b7c', '#b45309', '#6d28d9'];

function normalizarResumo(raw: unknown): DashboardResumoApi {
  const payload = (
    raw && typeof raw === 'object' && 'data' in raw && raw.data && typeof raw.data === 'object'
      ? raw.data
      : raw
  ) as Partial<DashboardResumoApi> | null;

  const variabilidade = Array.isArray(payload?.variabilidadeGenetica)
    ? payload.variabilidadeGenetica
        .map((item) => ({
          periodo: String(item?.periodo ?? ''),
          indice: Number(item?.indice ?? 0),
        }))
        .filter((item) => item.periodo.length > 0)
    : [];

  const marcadores = Array.isArray(payload?.distribuicaoMarcadores)
    ? payload.distribuicaoMarcadores
        .map((item, index) => ({
          nome: String(item?.nome ?? `Marcador ${index + 1}`),
          valor: Number(item?.valor ?? 0),
          cor: item?.cor || CORES_PADRAO[index % CORES_PADRAO.length],
        }))
        .filter((item) => item.nome.length > 0)
    : [];

  return {
    usuarioVinculado: payload?.usuarioVinculado ?? null,
    kpis: {
      plantasRegistradas: Number(payload?.kpis?.plantasRegistradas ?? 0),
      documentosCatalogados: Number(payload?.kpis?.documentosCatalogados ?? 0),
      fotosImagens: Number(payload?.kpis?.fotosImagens ?? 0),
      acessosBag: Number(payload?.kpis?.acessosBag ?? 0),
      pesquisadores: Number(payload?.kpis?.pesquisadores ?? 0),
      minhasPlantas: Number(payload?.kpis?.minhasPlantas ?? 0),
    },
    variabilidadeGenetica: variabilidade,
    distribuicaoMarcadores: marcadores,
    plantaDestaque: payload?.plantaDestaque ?? null,
    minhasPlantas: Array.isArray(payload?.minhasPlantas) ? payload.minhasPlantas : [],
  };
}

export const analyticsService = {
  async obterDashboard(): Promise<DashboardResumoApi> {
    const { data } = await api.get<unknown>('/analytics/dashboard');
    return normalizarResumo(data);
  },
};