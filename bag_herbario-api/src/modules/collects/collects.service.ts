import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CollectEntity } from './entities/collect.entity';


@Injectable()
export class CollectsService {
  constructor(
    @InjectRepository(CollectEntity)
    private readonly repo: Repository<CollectEntity>,
  ) {}

  findAll() {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  create(data: Partial<CollectEntity>) {
    return this.repo.save(this.repo.create(data));
  }

  async remove(id: string) {
    const res = await this.repo.delete(id);
    if (!res.affected) throw new NotFoundException('Coleta não encontrada.');
    return { deleted: true, id };
  }
}