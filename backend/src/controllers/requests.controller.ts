import type { Request, Response } from "express";
import { HttpError } from "../lib/httpError";
import { createRequestSchema } from "../lib/validation";
import * as requests from "../services/requests.service";

/** Ключ отмены клиент передаёт в заголовке X-Cancel-Token. */
const tokenFrom = (req: Request) => {
  const token = req.get("x-cancel-token");
  if (!token) throw new HttpError(404, "Заявка не найдена");
  return token;
};

export const postRequest = async (req: Request, res: Response) => {
  const input = createRequestSchema.parse(req.body ?? {});
  res.status(201).json(await requests.createRequest(input));
};

export const getMine = async (req: Request, res: Response) => {
  res.json({ request: await requests.getMyRequest(tokenFrom(req)) });
};

export const cancelMine = async (req: Request, res: Response) => {
  res.json({ request: await requests.cancelMyRequest(tokenFrom(req)) });
};
