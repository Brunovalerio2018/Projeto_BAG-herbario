import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateUsuarios1796072189033 implements MigrationInterface {
    name = 'CreateUsuarios1796072189033'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "usuarios" ("id" SERIAL NOT NULL, "nome" character varying(150) NOT NULL, "email" character varying(180) NOT NULL, "senha" character varying NOT NULL, "perfil" character varying(30) NOT NULL DEFAULT 'PESQUISADOR', "ativo" boolean NOT NULL DEFAULT true, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_446adfc18b35418aac32ae0b7b5" UNIQUE ("email"), CONSTRAINT "PK_d7281c63c176e152e4c531594a8" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "usuarios"`);
    }

}
