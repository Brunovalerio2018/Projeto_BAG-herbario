import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateBagHerbarioTables1796087982076 implements MigrationInterface {
    name = 'CreateBagHerbarioTables1796087982076'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "usuarios" ("id" SERIAL NOT NULL, "nome" character varying(150) NOT NULL, "email" character varying(180) NOT NULL, "senha" character varying NOT NULL, "perfil" character varying(30) NOT NULL DEFAULT 'PESQUISADOR', "ativo" boolean NOT NULL DEFAULT true, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_446adfc18b35418aac32ae0b7b5" UNIQUE ("email"), CONSTRAINT "PK_d7281c63c176e152e4c531594a8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "accessions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "accessionCode" character varying(60) NOT NULL, "scientificName" character varying(180) NOT NULL, "collectionCode" character varying(120), "originLocation" character varying(120), "status" character varying(80) NOT NULL DEFAULT 'ATIVO', "characterization" jsonb, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_8ecdc64741c1260a04984021fdf" UNIQUE ("accessionCode"), CONSTRAINT "PK_df56ce4776706a0d5d1b187f9c1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "collections" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying(40) NOT NULL, "name" character varying(160) NOT NULL, "unit" character varying(120), "description" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_ee009e9511d947ebb1697cbd987" UNIQUE ("code"), CONSTRAINT "PK_21c00b1ebbd41ba1354242c5c4e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "collects" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "collectCode" character varying(60) NOT NULL, "scientificName" character varying(180) NOT NULL, "municipality" character varying(140), "latitude" double precision, "longitude" double precision, "collectorName" character varying(140), "collectedAt" TIMESTAMP, "fieldNotes" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_7b52d66a76cced309b54feea453" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "document_templates" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying(80) NOT NULL, "name" character varying(180) NOT NULL, "fileFormat" character varying(30) NOT NULL, "templateStorageKey" character varying(500) NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_4dfa5bb611939517d690b005240" UNIQUE ("code"), CONSTRAINT "PK_0372838b7b7cd3571aef80466d1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "photos" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "caption" character varying(180) NOT NULL, "category" character varying(60) NOT NULL DEFAULT 'COLETA', "imageUrl" character varying(500) NOT NULL, "scientificName" character varying(180), "ocrLabelText" text, "capturedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_5220c45b8e32d49d767b9b3d725" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "researchers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fullName" character varying(160) NOT NULL, "email" character varying(160) NOT NULL, "specialty" character varying(120), "institution" character varying(140), "orcid" character varying(40), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_6420eaf0897733fd6480dfdcec5" UNIQUE ("email"), CONSTRAINT "PK_7d8f21965244b6a051c4fef4a8d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "taxonomies" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "scientificName" character varying(180) NOT NULL, "family" character varying(120), "genus" character varying(120), "popularNames" text array NOT NULL DEFAULT '{}', "synonyms" text array NOT NULL DEFAULT '{}', CONSTRAINT "PK_f8c39bce97175559a2223be37f6" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "taxonomies"`);
        await queryRunner.query(`DROP TABLE "researchers"`);
        await queryRunner.query(`DROP TABLE "photos"`);
        await queryRunner.query(`DROP TABLE "document_templates"`);
        await queryRunner.query(`DROP TABLE "collects"`);
        await queryRunner.query(`DROP TABLE "collections"`);
        await queryRunner.query(`DROP TABLE "accessions"`);
        await queryRunner.query(`DROP TABLE "usuarios"`);
    }

}
