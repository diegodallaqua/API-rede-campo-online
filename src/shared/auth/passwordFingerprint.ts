import { createHash } from "crypto";

/**
 * Resumo da senha gravada (já em hash), levado dentro do token. Quando a senha
 * muda, o resumo deixa de bater e os tokens antigos param de valer.
 */
export function passwordFingerprint(passwordHash: string): string {
  return createHash("sha256").update(passwordHash).digest("hex");
}
