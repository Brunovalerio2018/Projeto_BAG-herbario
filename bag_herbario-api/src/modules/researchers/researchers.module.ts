import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ResearchersService } from './researchers.service';
import { ResearchersController } from './researchers.controller';
import { ResearcherEntity } from './entities/researcher.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ResearcherEntity])],
  controllers: [ResearchersController],
  providers: [ResearchersService],
  exports: [ResearchersService, TypeOrmModule],
})
export class ResearchersModule {}