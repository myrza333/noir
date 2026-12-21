import type { CookieOptions, Request, Response } from "express";
import { z } from "zod";
import { env } from "../config/env";
import { HttpError } from "../lib/httpError";
import { SESSION_COOKIE } from "../middlewares/requireAdmin";
import { createSession, deleteSession, verifyCredentials } from "../services/auth.service";

const loginSchema = z.object({
  email: z.string().trim().max(200).default(""),
  password: z.string().max(200).default(""),
  remember: z.boolean().optional().default(false),
});

const cookieBase: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.isProd,
  path: "/",
};

export const login = async (req: Request, res: Response) => {
  const { email, password, remember } = loginSchema.parse(req.body ?? {});
  const admin = email && password ? await verifyCredentials(email, password) : null;
  if (!admin) throw new HttpError(401, "Неверный email или пароль");

  const { token, ttl } = await createSession(admin.id, remember);
  res.cookie(SESSION_COOKIE, token, remember ? { ...cookieBase, maxAge: ttl } : cookieBase);
  res.json({ email: admin.email });
};

export const logout = async (req: Request, res: Response) => {
  const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
  if (token) await deleteSession(token);
  res.clearCookie(SESSION_COOKIE, cookieBase);
  res.status(204).end();
};

export const me = (_req: Request, res: Response) => {
  res.json({ email: (res.locals.admin as { email: string }).email });
};
