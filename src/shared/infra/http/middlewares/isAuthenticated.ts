import { createHash } from "crypto";
import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../../../errors/AppError";
import { AuthenticatedUser } from "../../../auth/permissions";
import { passwordFingerprint } from "../../../auth/passwordFingerprint";
import { authConfig } from "../../../../config/auth";
import { AppDataSource } from "../../database/data-source";
import { Member } from "../../../../modules/members/entities/Member";
import { TokenBlacklist } from "../../../../modules/sessions/entities/TokenBlacklist";

type TokenPayload = {
  sub: string;
  password_fingerprint?: string;
};

async function authenticate(req: Request): Promise<AuthenticatedUser> {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    throw new AppError("JWT token missing", 401, "TOKEN_MISSING");
  }

  const [, token] = authHeader.split(" ");
  if (!token) {
    throw new AppError("JWT token missing", 401, "TOKEN_MISSING");
  }

  let decoded: TokenPayload;
  try {
    decoded = jwt.verify(token, authConfig.jwt.secret) as TokenPayload;
  } catch {
    throw new AppError("Invalid JWT token", 401, "TOKEN_INVALID");
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const blacklisted = await AppDataSource.getRepository(TokenBlacklist).count({
    where: { token_hash: tokenHash },
  });
  if (blacklisted > 0) {
    throw new AppError("Invalid JWT token", 401, "TOKEN_INVALID");
  }

  // Dados lidos do banco, e não do token: excluir um membro, trocar seu papel
  // ou sua senha vale já na requisição seguinte.
  const member = await AppDataSource.getRepository(Member).findOne({
    select: { id: true, member_role_id: true, organization_id: true, password: true },
    where: { id: Number(decoded.sub) },
  });
  if (!member?.password || passwordFingerprint(member.password) !== decoded.password_fingerprint) {
    throw new AppError("Invalid JWT token", 401, "TOKEN_INVALID");
  }

  return {
    id: member.id,
    role_id: member.member_role_id,
    organization_id: member.organization_id,
  };
}

export async function isAuthenticated(req: Request, _res: Response, next: NextFunction) {
  req.user = await authenticate(req);

  return next();
}

/**
 * Para rotas públicas que mostram mais dados a quem fez login. Token ausente
 * ou inválido não é erro: a requisição segue como visitante, sem `req.user`.
 */
export async function identifyUser(req: Request, _res: Response, next: NextFunction) {
  req.user = await authenticate(req).catch(() => undefined);

  return next();
}
