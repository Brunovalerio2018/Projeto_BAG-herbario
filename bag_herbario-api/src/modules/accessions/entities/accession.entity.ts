import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('accessions')
export class AccessionEntity {
  @PrimaryGeneratedColumn('uuid')
    id!: string;

  @Column({ unique: true, length: 60 })
    accessionCode!: string; // Ex: 'BRA-004587'

  @Column({ length: 180 })
    scientificName!: string;

  @Column({ length: 120, nullable: true })
    collectionCode!: string;

  @Column({ length: 120, nullable: true })
    originLocation!: string;

  @Column({ length: 80, default: 'ATIVO' })
    status!: string;

  @Column({ type: 'jsonb', nullable: true })
    characterization!: Record<string, any>;

  @CreateDateColumn()
    createdAt!: Date;
}