  import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseIntPipe,
    Post,
    UseGuards,
  } from '@nestjs/common';
  import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
  } from '@nestjs/swagger';

  import { CreateUsuarioDto } from './dto/create-usuarios.dto';
  import { UsuariosService } from './usuarios.service';
  import { RolesGuard } from '../auth/roles.guard';
  import { JwtAuthGuard } from '../auth/jwt-auth.guard';
  import { Roles } from '../auth/roles.decorator';

  @ApiTags('Usuários')
  @Controller('usuarios')
  export class UsuariosController {
    constructor(private readonly usuariosService: UsuariosService) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Cadastrar novo usuário' })
    @ApiResponse({ status: 201, description: 'Usuário criado com sucesso.' })
    @ApiResponse({ status: 400, description: 'Dados inválidos para o usuário.' })
    @ApiResponse({ status: 409, description: 'E-mail já cadastrado.' })
    criar(@Body() dto: CreateUsuarioDto) {
      return this.usuariosService.criar(dto);
    }

    @Get()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN', 'CURADOR')
    @ApiBearerAuth('access-token')
    @ApiOperation({ summary: 'Listar usuários cadastrados' })
    @ApiResponse({ status: 200, description: 'Lista de usuários cadastrados.' })
    @ApiResponse({ status: 401, description: 'Não autorizado.' })
    @ApiResponse({ status: 403, description: 'Acesso negado para o perfil.' })
    listar() {
      return this.usuariosService.listar();
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN', 'CURADOR', 'PESQUISADOR')
    @ApiBearerAuth('access-token')
    @ApiOperation({ summary: 'Buscar usuário por ID' })
    @ApiResponse({ status: 200, description: 'Usuário encontrado.' })
    @ApiResponse({ status: 401, description: 'Não autorizado.' })
    @ApiResponse({ status: 403, description: 'Acesso negado para o perfil.' })
    @ApiResponse({ status: 404, description: 'Usuário não encontrado.' })
    buscarPorId(@Param('id', ParseIntPipe) id: number) {
      return this.usuariosService.buscarPorId(id);
    }
  }
