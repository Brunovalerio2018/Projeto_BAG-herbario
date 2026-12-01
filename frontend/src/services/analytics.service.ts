import api from '../config/api';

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
  variabilidadeGenetica: { periodo: string; indice: number }[];
  distribuicaoMarcadores: { nome: string; valor: number; cor: string }[];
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

export const analyticsService = {
  async obterDashboard(): Promise<DashboardResumoApi> {
    const { data } = await api.get<DashboardResumoApi>('/analytics/dashboard');
    return data;
  },
};