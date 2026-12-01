import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PhotosService } from './photos.service';
import { PhotosController } from './photos.controller';
import { PhotoItemEntity } from './entities/photo-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PhotoItemEntity])],
  controllers: [PhotosController],
  providers: [PhotosService],
  exports: [PhotosService, TypeOrmModule],
})
export class PhotosModule {}