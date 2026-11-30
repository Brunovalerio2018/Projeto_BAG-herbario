import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type PerfilUsuario = 'ADMIN' | 'PESQUISADOR' | 'CURADOR';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  nome: string;

  @Column({ unique: true, length: 180 })
  email: string;

  @Column({ select: false })
  senha: string;

  @Column({ type: 'varchar', length: 30, default: 'PESQUISADOR' })
  perfil: PerfilUsuario;

  @Column({ default: true })
  ativo: boolean;

  @CreateDateColumn({ name: 'criado_em' })
  criadoEm: Date;

  @UpdateDateColumn({ name: 'atualizado_em' })
  atualizadoEm: Date;
}
