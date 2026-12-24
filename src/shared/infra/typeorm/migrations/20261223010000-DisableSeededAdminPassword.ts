import { MigrationInterface, QueryRunner } from "typeorm";

// SHA-256 do hash que o seed inicial gravava para o administrador. A senha dele é
// pública, por estar no histórico do repositório; o resumo permite reconhecê-la
// sem trazer o hash de volta para o código.
const SEEDED_PASSWORD_SHA256 =
  "63ecb88b69ffb6cf343f2a64c9fd7086f8057936def88c7ea4cf4b006e2d4cb0";

/**
 * Apaga a senha conhecida do administrador criado pelo seed. Sem senha gravada, o
 * login é recusado até alguém definir outra (ver md/instalacao.md). Quem já trocou
 * a senha não é afetado.
 */
export class DisableSeededAdminPassword20261223010000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      "UPDATE `member` SET `password` = NULL WHERE SHA2(`password`, 256) = ?",
      [SEEDED_PASSWORD_SHA256]
    );
  }

  public async down(): Promise<void> {
    // Nada a desfazer: restaurar a senha pública reabriria a falha.
  }
}
