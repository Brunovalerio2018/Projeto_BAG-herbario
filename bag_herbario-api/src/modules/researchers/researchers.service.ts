import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResearcherEntity } from './entities/researcher.entity';


@Injectable()
export class ResearchersService {
  constructor(
    @InjectRepository(ResearcherEntity)
    private readonly repo: Repository<ResearcherEntity>,
  ) {}

  findAll() {
    return this.repo.find({ order: { fullName: 'ASC' } });
  }

  create(data: Partial<ResearcherEntity>) {
    return this.repo.save(this.repo.create(data));
  }

  async remove(id: string) {
    const res = await this.repo.delete(id);
    if (!res.affected) throw new NotFoundException('Pesquisador não encontrado.');
    return { deleted: true, id };
  }
}