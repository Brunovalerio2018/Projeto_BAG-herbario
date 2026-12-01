import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { PerfilUsuario } from '../../common/filters/acesso.enum';
import { CreatePlantDto } from './dto/create-plant.dto';
import { UpdatePlantDto } from './dto/update-plant.dto';
import { PlantsService } from './plants.service';

@Controller('plants')
export class PlantsController {
  constructor(private readonly plantsService: PlantsService) {}

  @Post()
  create(@Body() dto: CreatePlantDto) {
    return this.plantsService.create(dto);
  }

  @Get()
  findAll(
    @Req() req: { user?: { perfil?: PerfilUsuario | string } },
    @Query('busca') busca?: string,
  ) {
    return this.plantsService.findAll(req.user?.perfil, busca);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user?: { perfil?: PerfilUsuario | string } },
  ) {
    return this.plantsService.findOne(id, req.user?.perfil);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePlantDto,
  ) {
    return this.plantsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.plantsService.remove(id);
  }
}