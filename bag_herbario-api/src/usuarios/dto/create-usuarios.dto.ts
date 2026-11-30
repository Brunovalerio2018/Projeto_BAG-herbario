import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import * as usuarioEntity from '../entities/usuario.entity';

export class CreateUsuarioDto {
  @ApiProperty({ example: 'Ana Cristina Mazzocato' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 'ana.mazzocato@embrapa.br' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SenhaSegura123', minLength: 6 })
  @IsString()
  @MinLength(6)
  senha: string;

  @ApiPropertyOptional({
    enum: ['ADMIN', 'PESQUISADOR', 'CURADOR'],
    default: 'PESQUISADOR',
  })
  @IsOptional()
  @IsIn(['ADMIN', 'PESQUISADOR', 'CURADOR'])
  perfil?: usuarioEntity.PerfilUsuario;
}
