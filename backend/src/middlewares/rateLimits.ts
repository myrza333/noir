import type { Request } from "express";
import { rateLimit } from "express-rate-limit";
import { env } from "../config/env";
import { connectionKey, visitorKey } from "../lib/clientIp";

const message = (text: string) => ({ message: text });
const emailOf = (req: Request) =>
  String(req.body?.email ?? "")
    .trim()
    .toLowerCase();

export const createRequestLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => env.isTest,
  keyGenerator: visitorKey,
  message: message("Слишком много заявок. Попробуйте позже или позвоните нам."),
});

const loginLimitBase = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: message("Слишком много попыток. Попробуйте через 15 минут."),
} as const;

export const loginLimit = rateLimit({
  ...loginLimitBase,
  identifier: "login-visitor",
  limit: 5,
  keyGenerator: (req) => `${visitorKey(req)}|${emailOf(req)}`,
});

export const loginConnectionLimit = rateLimit({
  ...loginLimitBase,
  identifier: "login-connection",
  limit: 20,
  keyGenerator: (req) => `${connectionKey(req)}|${emailOf(req)}`,
});
