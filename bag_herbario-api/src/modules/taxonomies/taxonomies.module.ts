import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaxonomyEntity } from './entities/taxonomy.entity';
import { TaxonomiesService } from './taxonomies.service';
import { TaxonomiesController } from './taxonomies.controller';

@Module({
  imports: [TypeOrmModule.forFeature([TaxonomyEntity])],
  controllers: [TaxonomiesController],
  providers: [TaxonomiesService],
  exports: [TaxonomiesService, TypeOrmModule],
})
export class TaxonomiesModule {}