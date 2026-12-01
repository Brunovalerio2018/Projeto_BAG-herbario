import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { VisibilidadeRecurso } from '../../../common/filters/acesso.enum';

@Entity('plants')
export class Plant {
  @PrimaryGeneratedColumn()
    id!: number;

  @Column({ unique: true })
    codigo!: string;

  @Column({ name: 'collection_id', type: 'int', nullable: true })
    collectionId!: number | null;

  @Column({ name: 'taxonomy_id', type: 'int', nullable: true })
    taxonomyId!: number | null;

  @Column({ name: 'responsavel_id', type: 'int', nullable: true })
    responsavelId!: number | null;

  @Column({ type: 'jsonb', nullable: true })
    genetica!: {
        dnaResumo?: string;
        genoma?: string;
        marcadores?: string[];
        variabilidade?: string;
        distribuicao?: string;
    } | null;

  @Column({
        type: 'enum',
        enum: VisibilidadeRecurso,
        default: VisibilidadeRecurso.INTERNO,
    })
    visibilidade!: VisibilidadeRecurso;

  @Column({ default: 'ATIVO' })
    status!: string;

  @CreateDateColumn({ name: 'created_at' })
    createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
    updatedAt!: Date;
}
