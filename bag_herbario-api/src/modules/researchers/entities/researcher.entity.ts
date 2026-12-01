import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('researchers')
export class ResearcherEntity {
  @PrimaryGeneratedColumn('uuid')
    id!: string;

  @Column({ length: 160 })
    fullName!: string;

  @Column({ length: 160, unique: true })
    email!: string;

  @Column({ length: 120, nullable: true })
    specialty!: string;

  @Column({ length: 140, nullable: true })
    institution!: string;

  @Column({ length: 40, nullable: true })
    orcid!: string;

  @CreateDateColumn()
    createdAt!: Date;
}