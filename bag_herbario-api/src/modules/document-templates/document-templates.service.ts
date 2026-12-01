import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentTemplateItemEntity } from './entities/document-template-item.entity';


@Injectable()
export class DocumentTemplatesService {
  constructor(
    @InjectRepository(DocumentTemplateItemEntity)
    private readonly repo: Repository<DocumentTemplateItemEntity>,
  ) {}

  findAll() {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  create(data: Partial<DocumentTemplateItemEntity>) {
    return this.repo.save(this.repo.create(data));
  }

  async remove(id: string) {
    const res = await this.repo.delete(id);
    if (!res.affected)
      throw new NotFoundException('Modelo de documento não encontrado.');
    return { deleted: true, id };
  }
}