import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  PerfilUsuario,
  VisibilidadeRecurso,
} from '../../common/filters/acesso.enum';
import { CreatePlantDto } from './dto/create-plant.dto';
import { UpdatePlantDto } from './dto/update-plant.dto';
import { Plant } from './entities/plant.entity';

@Injectable()
export class PlantsService {
  constructor(
    @InjectRepository(Plant)
    private readonly plantRepo: Repository<Plant>,
  ) {}

  private podeVerRestrito(perfil?: PerfilUsuario | string): boolean {
    return (
      perfil === PerfilUsuario.ADMIN || perfil === PerfilUsuario.CURADOR
    );
  }

  async create(dto: CreatePlantDto) {
    const novaPlanta = this.plantRepo.create({
      codigo: dto.codigo.trim(),
      collectionId: dto.collectionId ?? null,
      taxonomyId: dto.taxonomyId ?? null,
      responsavelId: dto.responsavelId ?? null,
      genetica: dto.genetica ?? null,
      visibilidade: dto.visibilidade ?? VisibilidadeRecurso.INTERNO,
      status: dto.status ?? 'ATIVO',
    });

    return this.plantRepo.save(novaPlanta);
  }

  async findAll(perfil?: PerfilUsuario | string, busca?: string) {
    const plantas = await this.plantRepo.find({
      order: { id: 'DESC' },
    });

    const visiveis = plantas.filter((planta) =>
      this.podeVerRestrito(perfil)
        ? true
        : planta.visibilidade !== VisibilidadeRecurso.RESTRITO,
    );

    const termo = busca?.trim().toLowerCase();
    if (!termo) return visiveis;

    return visiveis.filter(
      (p) =>
        (p.codigo ?? '').toLowerCase().includes(termo) ||
        (p.status ?? '').toLowerCase().includes(termo),
    );
  }

  async findOne(id: number, perfil?: PerfilUsuario | string) {
    const planta = await this.plantRepo.findOne({ where: { id } });

    if (!planta) {
      throw new NotFoundException('Planta não encontrada.');
    }

    if (
      planta.visibilidade === VisibilidadeRecurso.RESTRITO &&
      !this.podeVerRestrito(perfil)
    ) {
      throw new ForbiddenException(
        'Você não tem permissão para visualizar este registro restrito.',
      );
    }

    return planta;
  }

  async update(id: number, dto: UpdatePlantDto) {
    const planta = await this.plantRepo.findOne({ where: { id } });

    if (!planta) {
      throw new NotFoundException('Planta não encontrada.');
    }

    if (dto.codigo !== undefined) planta.codigo = dto.codigo.trim();
    if (dto.collectionId !== undefined) planta.collectionId = dto.collectionId;
    if (dto.taxonomyId !== undefined) planta.taxonomyId = dto.taxonomyId;
    if (dto.responsavelId !== undefined) planta.responsavelId = dto.responsavelId;
    if (dto.genetica !== undefined) {
      planta.genetica = { ...(planta.genetica ?? {}), ...dto.genetica };
    }
    if (dto.visibilidade !== undefined) planta.visibilidade = dto.visibilidade;
    if (dto.status !== undefined) planta.status = dto.status;

    return this.plantRepo.save(planta);
  }

  async remove(id: number) {
    const planta = await this.plantRepo.findOne({ where: { id } });
    if (!planta) {
      throw new NotFoundException('Planta não encontrada.');
    }

    await this.plantRepo.remove(planta);
    return { removido: true, id };
  }
}