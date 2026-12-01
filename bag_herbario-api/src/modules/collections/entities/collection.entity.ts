import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('collections')
export class CollectionEntity {
  @PrimaryGeneratedColumn('uuid')
    id!: string;

  @Column({ unique: true, length: 40 })
    code!: string; // Ex: 'HERBARIO', 'BAG', 'EXSICATAS'

  @Column({ length: 160 })
    name!: string;

  @Column({ length: 120, nullable: true })
    unit!: string; // Ex: 'Embrapa Pecuária Sul - Bagé/RS'

  @Column({ type: 'text', nullable: true })
    description!: string;

  @CreateDateColumn()
    createdAt!: Date;
}
