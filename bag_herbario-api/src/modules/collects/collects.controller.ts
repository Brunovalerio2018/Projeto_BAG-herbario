import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { CollectsService } from './collects.service';
import { CollectEntity } from './entities/collect.entity';


@Controller('collects')
export class CollectsController {
  constructor(private readonly service: CollectsService) {}

  @Get()
  list() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() body: Partial<CollectEntity>) {
    return this.service.create(body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}