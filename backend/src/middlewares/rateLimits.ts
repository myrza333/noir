import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { env } from "../config/env";

const message = (text: string) => ({ message: text });

/** Защита от спама заявками: не больше 5 заявок в час с одного IP. */
export const createRequestLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => env.isTest,
  message: message("Слишком много заявок. Попробуйте позже или позвоните нам."),
});

/**
 * Защита входа от подбора пароля: 5 неудачных попыток за 15 минут
 * для пары «IP + email». Удачные входы не считаются.
 */
export const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip ?? "")}|${String(req.body?.email ?? "").trim().toLowerCase()}`,
  message: message("Слишком много попыток. Попробуйте через 15 минут."),
});
