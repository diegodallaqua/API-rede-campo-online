import { AppError } from "../errors/AppError";

/** Id do papel Fundador na tabela `memberrole`, que age como administrador. */
const FOUNDER_ROLE_ID = 1;

export interface AuthenticatedUser {
  id: number;
  role_id: number;
  organization_id: number;
}

export function isFounder(user: AuthenticatedUser): boolean {
  return user.role_id === FOUNDER_ROLE_ID;
}

/**
 * O Fundador altera qualquer registro; os demais papéis, só o que criaram.
 * Sem dono conhecido (`ownerId` nulo), só o Fundador altera.
 */
export function ensureCanManage(user: AuthenticatedUser, ownerId: number | null): void {
  if (isFounder(user) || ownerId === user.id) return;

  throw new AppError("Você só pode alterar registros criados por você.", 403, "FORBIDDEN");
}
