import { AuthenticatedUser } from "../shared/auth/permissions";

declare global {
  namespace Express {
    interface Request {
      /** Preenchido por `isAuthenticated` e, quando há login, por `identifyUser`. */
      user?: AuthenticatedUser;
    }
  }
}
