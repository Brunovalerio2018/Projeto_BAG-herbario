  import 'dotenv/config';
  import { Injectable, UnauthorizedException } from '@nestjs/common';
  import { PassportStrategy } from '@nestjs/passport';
  import { ExtractJwt, Strategy } from 'passport-jwt';
  import { UsuariosService } from '../usuarios/usuarios.service';

  export interface JwtPayload {
    sub: number;
    email: string;
    perfil: string;
  }

  @Injectable()
  export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private readonly usuariosService: UsuariosService) {
      super({
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        ignoreExpiration: false,
        secretOrKey:
          process.env.JWT_SECRET || 'bag_herbario_super_secret_change_in_prod',
      });
    }

    async validate(payload: JwtPayload) {
      const usuario = await this.usuariosService.buscarPorId(payload.sub);
      if (!usuario || !usuario.ativo) {
        throw new UnauthorizedException('Usuário inativo ou inválido.');
      }
      return {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
      };
    }
  }
