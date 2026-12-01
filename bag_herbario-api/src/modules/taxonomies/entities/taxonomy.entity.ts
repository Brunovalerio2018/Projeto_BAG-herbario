import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('taxonomies')
export class TaxonomyEntity {
  @PrimaryGeneratedColumn('uuid')
    id!: string;

  @Column({ length: 180 })
    scientificName!: string;

  @Column({ length: 120, nullable: true })
    family!: string;

  @Column({ length: 120, nullable: true })
    genus!: string;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
    popularNames!: string[];

  @Column({ type: 'text', array: true, default: () => "'{}'" })
    synonyms!: string[];
}