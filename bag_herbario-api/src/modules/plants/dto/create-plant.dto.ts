import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { VisibilidadeRecurso } from '../../../common/filters/acesso.enum';

export class GeneticaDto {
  @IsOptional()
  @IsString()
  dnaResumo?: string;

  @IsOptional()
  @IsString()
  genoma?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  marcadores?: string[];

  @IsOptional()
  @IsString()
  variabilidade?: string;

  @IsOptional()
  @IsString()
  distribuicao?: string;
}

export class CreatePlantDto {
  @IsString()
  @IsNotEmpty()
  codigo: string;

  @IsOptional()
  @IsInt()
  collectionId?: number;

  @IsOptional()
  @IsInt()
  taxonomyId?: number;

  @IsOptional()
  @IsInt()
  responsavelId?: number;

  @IsOptional()
  @IsObject()
  genetica?: GeneticaDto;

  @IsOptional()
  @IsEnum(VisibilidadeRecurso)
  visibilidade?: VisibilidadeRecurso;

  @IsOptional()
  @IsString()
  status?: string;
}