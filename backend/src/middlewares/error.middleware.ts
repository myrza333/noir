import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { HttpError } from "../lib/httpError";

/** Превращает ошибки zod в { field: message }: { name: "Введите имя", ... } */
export const zodErrors = (err: ZodError) => {
  const errors: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
};

export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    return res.status(400).json({ message: "Проверьте введённые данные", errors: zodErrors(err) });
  }
  // Ошибки чтения тела запроса (битый JSON, слишком большой запрос) — это ошибка клиента, не сервера.
  const bodyError = err as { type?: string; status?: number };
  if (bodyError.type === "entity.parse.failed") return res.status(400).json({ message: "Некорректный запрос" });
  if (bodyError.type === "entity.too.large") return res.status(413).json({ message: "Слишком большой запрос" });
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, ...(err.errors && { errors: err.errors }) });
  }
  // Неожиданная ошибка: подробности — только в лог сервера, клиенту — общий текст.
  console.error(err);
  res.status(500).json({ message: "Внутренняя ошибка сервера" });
};
