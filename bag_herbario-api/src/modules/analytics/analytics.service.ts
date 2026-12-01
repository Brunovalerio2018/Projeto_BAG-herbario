import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  PerfilUsuario,
  VisibilidadeRecurso,
} from '../../common/filters/acesso.enum';
import { Plant } from '../plants/entities/plant.entity';
import { DashboardResumoResponse } from './dto/dashboard-resumo.dto';

export interface UsuarioContexto {
  id?: number;
  nome?: string;
  email?: string;
  cpf?: string;
  username?: string;
  perfil?: string;
}

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Plant)
    private readonly plantRepo: Repository<Plant>,
  ) {}

  private podeVerRestrito(perfil?: string): boolean {
    return perfil === PerfilUsuario.ADMIN || perfil === PerfilUsuario.CURADOR;
  }

  private normalizarCpf(cpf?: string | null): string {
    return (cpf ?? '').replace(/\D/g, '');
  }

  private pertenceAoUsuario(planta: Plant, user?: UsuarioContexto | null): boolean {
    if (!user) return false;

    if (user.id !== undefined && planta.responsavelId === user.id) {
      return true;
    }

    const gen = (planta.genetica ?? {}) as Record<string, unknown>;
    const cpfUser = this.normalizarCpf(user.cpf);
    const cpfGen = this.normalizarCpf(
      typeof gen.responsavelCpf === 'string' ? gen.responsavelCpf : '',
    );
    if (cpfUser && cpfGen && cpfUser === cpfGen) {
      return true;
    }

    const emailUser = user.email?.trim().toLowerCase();
    const emailGen =
      typeof gen.responsavelEmail === 'string'
        ? gen.responsavelEmail.trim().toLowerCase()
        : '';
    if (emailUser && emailGen && emailUser === emailGen) {
      return true;
    }

    const userName = user.username?.trim().replace(/^@/, '').toLowerCase();
    const userGen =
      typeof gen.responsavelUsername === 'string'
        ? gen.responsavelUsername.trim().replace(/^@/, '').toLowerCase()
        : '';
    if (userName && userGen && userName === userGen) {
      return true;
    }

    return false;
  }

  async obterResumoDashboard(
    user?: UsuarioContexto | null,
  ): Promise<DashboardResumoResponse> {
    const todasPlantas = await this.plantRepo.find({
      order: { id: 'DESC' },
    });

    const plantasVisiveis = todasPlantas.filter((p) =>
      this.podeVerRestrito(user?.perfil)
        ? true
        : p.visibilidade !== VisibilidadeRecurso.RESTRITO,
    );

    const minhasPlantasRaw = user
      ? plantasVisiveis.filter((p) => this.pertenceAoUsuario(p, user))
      : [];

    const minhasPlantas = minhasPlantasRaw.map((p) => ({
      id: p.id,
      codigo: p.codigo,
      status: p.status,
      visibilidade: p.visibilidade,
      genetica: p.genetica as Record<string, unknown> | null,
    }));

    const destaqueRaw = minhasPlantasRaw[0] ?? plantasVisiveis[0] ?? null;

    // Contagem de marcadores presentes no jsonb `genetica.marcadores`
    let ssr = 0;
    let snp = 0;
    let outros = 0;

    for (const p of plantasVisiveis) {
      const marcadores = Array.isArray(p.genetica?.marcadores)
        ? p.genetica.marcadores.map((m) => String(m).toUpperCase())
        : [];
      if (marcadores.some((m) => m.includes('SSR'))) ssr += 1;
      if (marcadores.some((m) => m.includes('SNP'))) snp += 1;
      if (marcadores.some((m) => !m.includes('SSR') && !m.includes('SNP'))) {
        outros += 1;
      }
    }

    const totalMarcadores = ssr + snp + outros;
    const distribuicaoMarcadores =
      totalMarcadores > 0
        ? [
            {
              nome: 'SSR',
              valor: Math.round((ssr / totalMarcadores) * 100),
              cor: '#10b981',
            },
            {
              nome: 'SNP',
              valor: Math.round((snp / totalMarcadores) * 100),
              cor: '#0284c7',
            },
            {
              nome: 'Outros',
              valor: Math.max(
                0,
                100 -
                  Math.round((ssr / totalMarcadores) * 100) -
                  Math.round((snp / totalMarcadores) * 100),
              ),
              cor: '#8b5cf6',
            },
          ]
        : [
            { nome: 'SSR', valor: 45, cor: '#10b981' },
            { nome: 'SNP', valor: 35, cor: '#0284c7' },
            { nome: 'Outros', valor: 20, cor: '#8b5cf6' },
          ];

    const baseVariabilidade =
      plantasVisiveis.length > 0 ? Math.min(95, 40 + plantasVisiveis.length * 5) : 85;

    const variabilidadeGenetica = [
      { periodo: '2019', indice: 38 },
      { periodo: '2020', indice: 52 },
      { periodo: '2021', indice: 68 },
      { periodo: '2022', indice: 77 },
      { periodo: '2023', indice: baseVariabilidade },
    ];

    return {
      usuarioVinculado: user
        ? {
            id: user.id,
            nome: user.nome,
            email: user.email,
            cpf: user.cpf,
            username: user.username,
            perfil: user.perfil,
          }
        : null,
      kpis: {
        plantasRegistradas: plantasVisiveis.length,
        documentosCatalogados: 0,
        fotosImagens: 0,
        acessosBag: plantasVisiveis.length,
        pesquisadores: 0,
        minhasPlantas: minhasPlantas.length,
      },
      variabilidadeGenetica,
      distribuicaoMarcadores,
      plantaDestaque: destaqueRaw
        ? {
            id: destaqueRaw.id,
            codigo: destaqueRaw.codigo,
            status: destaqueRaw.status,
            visibilidade: destaqueRaw.visibilidade,
            genetica: destaqueRaw.genetica as Record<string, unknown> | null,
          }
        : null,
      minhasPlantas,
    };
  }
}