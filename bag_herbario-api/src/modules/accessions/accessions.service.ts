import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccessionEntity } from './entities/accession.entity';

@Injectable()
export class AccessionsService {
  constructor(
    @InjectRepository(AccessionEntity)
    private readonly repo: Repository<AccessionEntity>,
  ) {}

  findAll(code?: string) {
    const qb = this.repo.createQueryBuilder('acc');
    if (code?.trim()) {
      const term = `%${code.trim().toLowerCase()}%`;
      qb.where(
        '(LOWER(acc.accessionCode) LIKE :term OR LOWER(acc.scientificName) LIKE :term)',
        { term },
      );
    }
    return qb.orderBy('acc.createdAt', 'DESC').getMany();
  }

  create(data: Partial<AccessionEntity>) {
    return this.repo.save(this.repo.create(data));
  }

  async remove(id: string) {
    const res = await this.repo.delete(id);
    if (!res.affected) throw new NotFoundException('Acesso não encontrado.');
    return { deleted: true, id };
  }
}