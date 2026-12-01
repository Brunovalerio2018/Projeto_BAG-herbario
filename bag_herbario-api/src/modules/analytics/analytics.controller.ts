import { Controller, Get, Headers, Query, Req } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AnalyticsService, UsuarioContexto } from './analytics.service';

interface RequestComUsuario {
  user?: UsuarioContexto;
}

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({
    summary: 'Retorna KPIs, gráficos genéticos e registros vinculados ao perfil',
  })
  @ApiQuery({ name: 'cpf', required: false })
  @ApiQuery({ name: 'email', required: false })
  @ApiQuery({ name: 'username', required: false })
  getDashboard(
    @Req() req: RequestComUsuario,
    @Query('cpf') cpf?: string,
    @Query('email') email?: string,
    @Query('username') username?: string,
    @Headers('x-user-cpf') headerCpf?: string,
    @Headers('x-user-email') headerEmail?: string,
    @Headers('x-user-username') headerUsername?: string,
  ) {
    const usuarioEfetivo: UsuarioContexto | null =
      req.user || cpf || email || username || headerCpf || headerEmail || headerUsername
        ? {
            id: req.user?.id,
            nome: req.user?.nome,
            perfil: req.user?.perfil,
            cpf: cpf ?? headerCpf ?? req.user?.cpf,
            email: email ?? headerEmail ?? req.user?.email,
            username: username ?? headerUsername ?? req.user?.username,
          }
        : null;

    return this.analyticsService.obterResumoDashboard(usuarioEfetivo);
  }
}