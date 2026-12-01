import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('collects')
export class CollectEntity {
  @PrimaryGeneratedColumn('uuid')
    id!: string;

  @Column({ length: 60 })
    collectCode!: string;

  @Column({ length: 180 })
    scientificName!: string;

  @Column({ length: 140, nullable: true })
    municipality!: string;

  @Column({ type: 'double precision', nullable: true })
    latitude!: number;

  @Column({ type: 'double precision', nullable: true })
    longitude!: number;

  @Column({ length: 140, nullable: true })
    collectorName!: string;

  @Column({ type: 'timestamp', nullable: true })
    collectedAt!: Date;

  @Column({ type: 'text', nullable: true })
    fieldNotes!: string;

  @CreateDateColumn()
    createdAt!: Date;
}