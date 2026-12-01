import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { DocumentTemplatesService } from './document-templates.service';
import { DocumentTemplateItemEntity } from './entities/document-template-item.entity';


@Controller('document-templates')
export class DocumentTemplatesController {
  constructor(private readonly service: DocumentTemplatesService) {}

  @Get()
  list() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() body: Partial<DocumentTemplateItemEntity>) {
    return this.service.create(body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}