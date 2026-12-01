import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { TaxonomiesService } from './taxonomies.service';
import { TaxonomyEntity } from './entities/taxonomy.entity';

@Controller('taxonomies')
export class TaxonomiesController {
  constructor(private readonly service: TaxonomiesService) {}

  @Get()
  list(@Query('q') q?: string) {
    return this.service.findAll(q);
  }

  @Post()
  create(@Body() body: Partial<TaxonomyEntity>) {
    return this.service.create(body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}