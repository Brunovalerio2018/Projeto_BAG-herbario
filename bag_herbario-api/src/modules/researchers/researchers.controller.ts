import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ResearchersService } from './researchers.service';
import { ResearcherEntity } from './entities/researcher.entity';


@Controller('researchers')
export class ResearchersController {
  constructor(private readonly service: ResearchersService) {}

  @Get()
  list() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() body: Partial<ResearcherEntity>) {
    return this.service.create(body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}