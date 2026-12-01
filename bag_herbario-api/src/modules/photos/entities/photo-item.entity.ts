import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('photos')
export class PhotoItemEntity {
  @PrimaryGeneratedColumn('uuid')
    id!: string;

  @Column({ length: 180 })
    caption!: string;

  @Column({ length: 60, default: 'COLETA' })
    category!: string;

  @Column({ length: 500 })
    imageUrl!: string;

  @Column({ length: 180, nullable: true })
    scientificName!: string;

  @Column({ type: 'text', nullable: true })
    ocrLabelText!: string;

  @CreateDateColumn()
    capturedAt!: Date;
}