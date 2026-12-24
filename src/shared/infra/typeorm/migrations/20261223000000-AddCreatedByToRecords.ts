import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey } from "typeorm";

// Tabelas que passam a guardar quem criou o registro. `news` fica de fora porque
// já tem o autor em member_id; mídias, contribuidores e tipos de publicação
// seguem o dono do registro a que pertencem.
const TABLES = [
  "state",
  "city",
  "address",
  "organization",
  "project",
  "event",
  "publication",
  "externalauthor",
];

/**
 * Registros que já existem ficam com created_by nulo: sem dono conhecido, só o
 * Fundador pode alterá-los.
 */
export class AddCreatedByToRecords20261223000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const table of TABLES) {
      if (await queryRunner.hasColumn(table, "created_by")) continue;

      await queryRunner.addColumn(
        table,
        new TableColumn({ name: "created_by", type: "int", isNullable: true })
      );

      await queryRunner.createForeignKey(
        table,
        new TableForeignKey({
          name: `FK_${table}_created_by`,
          columnNames: ["created_by"],
          referencedTableName: "member",
          referencedColumnNames: ["id"],
          onDelete: "SET NULL",
          onUpdate: "CASCADE",
        })
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const table of TABLES) {
      await queryRunner.dropForeignKey(table, `FK_${table}_created_by`);
      await queryRunner.dropColumn(table, "created_by");
    }
  }
}
