import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('document_templates')
export class DocumentTemplateItemEntity {
  @PrimaryGeneratedColumn('uuid')
    id!: string;

  @Column({ unique: true, length: 80 })
    code!: string;

  @Column({ length: 180 })
    name!: string;

  @Column({ length: 30 })
    fileFormat!: string;

  @Column({ length: 500 })
    templateStorageKey!: string;

  @CreateDateColumn()
    createdAt!: Date;
}