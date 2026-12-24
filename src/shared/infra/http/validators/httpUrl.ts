import { Joi } from "celebrate";

/** Só aceita http e https: `javascript:` e `data:` executariam código no navegador. */
export const httpUrl = Joi.string()
  .trim()
  .uri({ scheme: ["http", "https"], encodeUri: true })
  .max(255);
