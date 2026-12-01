// src/auth/perfis.guard.ts
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { PERFIS_KEY } from './perfis.decorator';
import { PerfilUsuario } from '../common/filters/acesso.enum';

@Injectable()
export class PerfisGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const perfisPermitidos = this.reflector.getAllAndOverride<PerfilUsuario[]>(
      PERFIS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!perfisPermitidos || perfisPermitidos.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const perfilUsuario: PerfilUsuario | undefined = request.user?.perfil;

    if (!perfilUsuario) {
      throw new ForbiddenException('Perfil de usuário não identificado.');
    }

    // ADMIN tem acesso total ao sistema
    if (perfilUsuario === PerfilUsuario.ADMIN) {
      return true;
    }

    if (!perfisPermitidos.includes(perfilUsuario)) {
      throw new ForbiddenException(
        `Perfil ${perfilUsuario} não tem permissão para esta operação.`,
      );
    }

    return true;
  }
}