import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DocumentTemplatesService } from './document-templates.service';
import { DocumentTemplatesController } from './document-templates.controller';
import { DocumentTemplateItemEntity } from './entities/document-template-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DocumentTemplateItemEntity])],
  controllers: [DocumentTemplatesController],
  providers: [DocumentTemplatesService],
  exports: [DocumentTemplatesService, TypeOrmModule],
})
export class DocumentTemplatesModule {}