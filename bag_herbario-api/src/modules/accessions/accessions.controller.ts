import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { AccessionsService } from './accessions.service';
import { AccessionEntity } from './entities/accession.entity';

@Controller('accessions')
export class AccessionsController {
  constructor(private readonly service: AccessionsService) {}

  @Get()
  list(@Query('code') code?: string) {
    return this.service.findAll(code);
  }

  @Post()
  create(@Body() body: Partial<AccessionEntity>) {
    return this.service.create(body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}