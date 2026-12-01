import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccessionEntity } from './entities/accession.entity';
import { AccessionsService } from './accessions.service';
import { AccessionsController } from './accessions.controller';

@Module({
  imports: [TypeOrmModule.forFeature([AccessionEntity])],
  controllers: [AccessionsController],
  providers: [AccessionsService],
  exports: [AccessionsService, TypeOrmModule],
})
export class AccessionsModule {}