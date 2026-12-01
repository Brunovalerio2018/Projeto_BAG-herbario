import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaxonomyEntity } from './entities/taxonomy.entity';

@Injectable()
export class TaxonomiesService {
  constructor(
    @InjectRepository(TaxonomyEntity)
    private readonly repo: Repository<TaxonomyEntity>,
  ) {}

  findAll(q?: string) {
    const qb = this.repo.createQueryBuilder('tax');
    if (q?.trim()) {
      const term = `%${q.trim().toLowerCase()}%`;
      qb.where(
        `(LOWER(tax.scientificName) LIKE :term
          OR LOWER(tax.family) LIKE :term
          OR LOWER(tax.genus) LIKE :term
          OR array_to_string(tax.popularNames, ',') ILIKE :term
          OR array_to_string(tax.synonyms, ',') ILIKE :term)`,
        { term },
      );
    }
    return qb.orderBy('tax.scientificName', 'ASC').getMany();
  }

  create(data: Partial<TaxonomyEntity>) {
    return this.repo.save(this.repo.create(data));
  }

  async remove(id: string) {
    const res = await this.repo.delete(id);
    if (!res.affected) throw new NotFoundException('Taxonomia não encontrada.');
    return { deleted: true, id };
  }
}