export interface KpiResumo {
  plantasRegistradas: number;
  documentosCatalogados: number;
  fotosImagens: number;
  acessosBag: number;
  pesquisadores: number;
  minhasPlantas: number;
}

export interface PontoVariabilidade {
  periodo: string;
  indice: number;
}

export interface FatiaMarcador {
  nome: string;
  valor: number;
  cor: string;
}

export interface PlantaDestaqueResumo {
  id: number;
  codigo: string;
  status: string;
  visibilidade: string;
  genetica: Record<string, unknown> | null;
}

export interface DashboardResumoResponse {
  usuarioVinculado: {
    id?: number;
    nome?: string;
    email?: string;
    cpf?: string;
    username?: string;
    perfil?: string;
  } | null;
  kpis: KpiResumo;
  variabilidadeGenetica: PontoVariabilidade[];
  distribuicaoMarcadores: FatiaMarcador[];
  plantaDestaque: PlantaDestaqueResumo | null;
  minhasPlantas: PlantaDestaqueResumo[];
}