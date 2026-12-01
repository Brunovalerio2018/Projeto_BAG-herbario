// src/auth/perfis.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { PerfilUsuario } from '../usuarios/entities/usuario.entity';


export const PERFIS_KEY = 'perfis_autorizados';
export const Perfis = (...perfis: PerfilUsuario[]) =>
  SetMetadata(PERFIS_KEY, perfis);