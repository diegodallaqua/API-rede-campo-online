const REQUIRED = ["DB_HOST", "DB_PORT", "DB_USER", "DB_PASS", "DB_NAME", "JWT_SECRET"];

const REQUIRED_IN_PRODUCTION = [
  "CORS_ORIGIN",
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
  "R2_PUBLIC_URL",
];

const MIN_JWT_SECRET_LENGTH = 32;

/**
 * Impede a API de subir com configuração faltando, em vez de seguir com um
 * valor padrão inseguro.
 */
export function validateEnv(): void {
  const required =
    process.env.NODE_ENV === "production" ? [...REQUIRED, ...REQUIRED_IN_PRODUCTION] : REQUIRED;

  const missing = required.filter((name) => !process.env[name]?.trim());
  if (missing.length > 0) {
    throw new Error(`Variáveis de ambiente obrigatórias sem valor: ${missing.join(", ")}`);
  }

  if (process.env.JWT_SECRET!.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(`JWT_SECRET precisa ter pelo menos ${MIN_JWT_SECRET_LENGTH} caracteres`);
  }
}
