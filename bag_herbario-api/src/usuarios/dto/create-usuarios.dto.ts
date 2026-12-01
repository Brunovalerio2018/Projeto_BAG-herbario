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

export const PERFIS_USUARIO = [
  'ADMIN',
  'ADMIN_LIMITADO',
  'CURADOR',
  'PESQUISADOR',
] as const;

export class CreateUsuarioDto {
  @ApiProperty({ example: 'Ana Cristina Mazzocato' })
  @IsString({ message: 'O nome deve ser um texto.' })
  @IsNotEmpty({ message: 'O nome é obrigatório.' })
  nome: string;

  @ApiProperty({ example: 'acmazzocato@embrapa.br' })
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  email: string;

  @ApiProperty({ example: '123', minLength: 3 })
  @IsString({ message: 'A senha deve ser um texto.' })
  @MinLength(6, { message: 'A senha deve ter no mínimo 6 caracteres.' })
  senha: string;

  @ApiPropertyOptional({
    enum: PERFIS_USUARIO,
    default: 'PESQUISADOR',
    example: 'PESQUISADOR',
  })
  @IsOptional()
  @IsIn(PERFIS_USUARIO, {
    message: `Perfil inválido. Use um de: ${PERFIS_USUARIO.join(', ')}.`,
  })
  perfil?: usuarioEntity.PerfilUsuario;
}