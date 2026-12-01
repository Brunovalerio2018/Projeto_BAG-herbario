import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PhotoItemEntity } from './entities/photo-item.entity';


@Injectable()
export class PhotosService {
  constructor(
    @InjectRepository(PhotoItemEntity)
    private readonly repo: Repository<PhotoItemEntity>,
  ) {}

  findAll(species?: string) {
    const qb = this.repo.createQueryBuilder('photo');
    if (species?.trim()) {
      const term = `%${species.trim().toLowerCase()}%`;
      qb.where(
        '(LOWER(photo.scientificName) LIKE :term OR LOWER(photo.caption) LIKE :term OR LOWER(photo.ocrLabelText) LIKE :term)',
        { term },
      );
    }
    return qb.orderBy('photo.capturedAt', 'DESC').getMany();
  }

  create(data: Partial<PhotoItemEntity>) {
    return this.repo.save(this.repo.create(data));
  }

  async remove(id: string) {
    const res = await this.repo.delete(id);
    if (!res.affected) throw new NotFoundException('Fotografia não encontrada.');
    return { deleted: true, id };
  }
}