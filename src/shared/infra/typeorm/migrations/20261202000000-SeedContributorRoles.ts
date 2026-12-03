import { MigrationInterface, QueryRunner } from "typeorm";

// Papéis de contribuidor nunca foram incluídos no seed inicial, então bancos
// novos (ex.: produção) ficavam com a tabela vazia. INSERT IGNORE mantém a
// migration idempotente em bancos que já foram populados manualmente.
const CONTRIBUTOR_ROLES: Array<[number, string]> = [
  [1, "Autor"],
  [2, "Orientador"],
  [3, "Coorientador"],
  [4, "Organizador"],
  [5, "Editor"],
  [6, "Tradutor"],
  [7, "Revisor técnico"],
  [8, "Membro de banca"],
  [9, "Ilustrador"],
  [10, "Compilador"],
  [11, "Designer de capa"],
  [12, "Diagramador"],
  [13, "Revisor de texto"],
  [14, "Fotógrafo"],
  [15, "Cartógrafo"],
];

export class SeedContributorRoles20261202000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const placeholders = CONTRIBUTOR_ROLES.map(() => "(?, ?)").join(", ");
    await queryRunner.query(
      `INSERT IGNORE INTO \`contributorrole\` (\`id\`, \`name\`) VALUES ${placeholders}`,
      CONTRIBUTOR_ROLES.flat()
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Sem rollback: os papéis podem já existir antes desta migration e
    // estar referenciados por publicationcontributor.
  }
}
