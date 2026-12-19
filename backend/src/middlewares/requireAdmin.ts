import type { NextFunction, Request, Response } from "express";
import { getSessionAdmin } from "../services/auth.service";

export const SESSION_COOKIE = "noir_session";

/** Пропускает дальше только вошедшего барбера; кладёт его в res.locals.admin. */
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
  const admin = token ? await getSessionAdmin(token) : null;
  if (!admin) return res.status(401).json({ message: "Требуется вход" });
  res.locals.admin = admin;
  next();
}
