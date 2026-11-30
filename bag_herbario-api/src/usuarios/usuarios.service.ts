import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { QueryFailedError, Repository } from 'typeorm';
import { CreateUsuarioDto } from './dto/create-usuarios.dto';
import { Usuario } from './entities/usuario.entity';

export type UsuarioPublico = Omit<Usuario, 'senha'>;

interface PgQueryError {
  code?: string;
}

@Injectable()
export class UsuariosService implements OnModuleInit {
  private readonly logger = new Logger(UsuariosService.name);

  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      const total = await this.usuarioRepo.count();
      if (total === 0) {
        const senhaHash = await bcrypt.hash('123456', 10);
        const admin = this.usuarioRepo.create({
          nome: 'Administrador BAG',
          email: 'admin@embrapa.br',
          senha: senhaHash,
          perfil: 'ADMIN',
          ativo: true,
        });
        await this.usuarioRepo.save(admin);
        this.logger.log(
          'Usuário inicial criado -> email: admin@embrapa.br | senha: 123456',
        );
      }
    } catch (err) {
      this.logger.error('Erro no seed inicial de usuários:', err);
    }
  }

  async criar(dto: CreateUsuarioDto): Promise<UsuarioPublico> {
    const emailNormalizado = dto.email.trim().toLowerCase();

    const existente = await this.usuarioRepo.findOne({
      where: { email: emailNormalizado },
      select: { id: true },
    });

    if (existente) {
      throw new ConflictException('E-mail já cadastrado.');
    }

    const senhaHash = await bcrypt.hash(dto.senha, 10);

    const novo = this.usuarioRepo.create({
      nome: dto.nome.trim(),
      email: emailNormalizado,
      senha: senhaHash,
      perfil: dto.perfil ?? 'PESQUISADOR',
      ativo: true,
    });

    try {
      const salvo = await this.usuarioRepo.save(novo);
      const { senha: _, ...semSenha } = salvo;
      return semSenha;
    } catch (err) {
      this.logger.error('Falha ao salvar usuário no banco:', err);

      if (err instanceof QueryFailedError) {
        const pgCode = (err as QueryFailedError & PgQueryError).code;
        if (pgCode === '23505') {
          throw new ConflictException('E-mail já cadastrado.');
        }
        if (pgCode === '22P02' || pgCode === '23502' || pgCode === '23514') {
          throw new BadRequestException('Dados inválidos para o usuário.');
        }
      }

      throw new InternalServerErrorException(
        'Erro interno ao cadastrar usuário.',
      );
    }
  }

  async listar(): Promise<UsuarioPublico[]> {
    return this.usuarioRepo.find({
      order: { id: 'ASC' },
    });
  }

  async buscarPorId(id: number): Promise<UsuarioPublico> {
    const usuario = await this.usuarioRepo.findOne({ where: { id } });
    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }
    return usuario;
  }

  async buscarPorEmailComSenha(email: string): Promise<Usuario | null> {
    return this.usuarioRepo
      .createQueryBuilder('u')
      .addSelect('u.senha')
      .where('LOWER(u.email) = LOWER(:email)', { email: email.trim() })
      .getOne();
  }
}
