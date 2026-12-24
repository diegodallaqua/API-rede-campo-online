import { NextFunction, Request, Response } from "express";
import { isFounder } from "../../../auth/permissions";
import { AppError } from "../../../errors/AppError";

/** Restringe a rota ao papel Fundador. Usar depois de `isAuthenticated`. */
export function ensureFounder(req: Request, _res: Response, next: NextFunction) {
  if (!isFounder(req.user!)) {
    throw new AppError("Somente um membro Fundador pode realizar esta ação.", 403, "FORBIDDEN");
  }

  return next();
}
