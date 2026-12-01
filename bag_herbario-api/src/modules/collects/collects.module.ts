import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CollectsService } from './collects.service';
import { CollectsController } from './collects.controller';
import { CollectEntity } from './entities/collect.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CollectEntity])],
  controllers: [CollectsController],
  providers: [CollectsService],
  exports: [CollectsService, TypeOrmModule],
})
export class CollectsModule {}