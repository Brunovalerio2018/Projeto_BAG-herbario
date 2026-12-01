import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { CollectionsService } from './collections.service';
import { CollectionEntity } from './entities/collection.entity';

@Controller('collections')
export class CollectionsController {
  constructor(private readonly service: CollectionsService) {}

  @Get()
  list() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() body: Partial<CollectionEntity>) {
    return this.service.create(body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}