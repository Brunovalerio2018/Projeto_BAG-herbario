import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { PhotosService } from './photos.service';
import { PhotoItemEntity } from './entities/photo-item.entity';


@Controller('photos')
export class PhotosController {
  constructor(private readonly service: PhotosService) {}

  @Get()
  list(@Query('species') species?: string) {
    return this.service.findAll(species);
  }

  @Post()
  create(@Body() body: Partial<PhotoItemEntity>) {
    return this.service.create(body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}