import { Router } from "express";
import rateLimit from "express-rate-limit";
import { celebrate, Joi, Segments } from "celebrate";
import { SessionsController } from "../controllers/SessionsController";
import { LogoutController } from "../controllers/LogoutController";
import { isAuthenticated } from "../../../../shared/infra/http/middlewares/isAuthenticated";
import { AppError } from "../../../../shared/errors/AppError";

export const sessionsRoutes = Router();

const sessionsController = new SessionsController();
const logoutController = new LogoutController();

// O limite geral da API ainda permitiria milhares de tentativas de senha por dia.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(
      new AppError(
        "Muitas tentativas de login. Tente novamente em alguns minutos.",
        429,
        "TOO_MANY_LOGIN_ATTEMPTS"
      )
    ),
});

sessionsRoutes.post(
  "/",
  loginLimiter,
  celebrate({
    [Segments.BODY]: Joi.object({
      email: Joi.string().trim().email().max(180).required(),
      password: Joi.string().min(8).max(100).required(),
    }),
  }),
  sessionsController.handle
);

sessionsRoutes.delete("/", isAuthenticated, logoutController.handle);
