import type { Request, Response } from "express";
import { HttpError } from "../lib/httpError";
import {
  createServiceSchema,
  idParamSchema,
  listRequestsQuerySchema,
  patchRequestSchema,
  patchServiceSchema,
} from "../lib/validation";
import * as adminRequests from "../services/adminRequests.service";
import * as services from "../services/services.service";

const idFrom = (req: Request) => {
  const parsed = idParamSchema.safeParse(req.params.id);
  if (!parsed.success) throw new HttpError(404, "Не найдено");
  return parsed.data;
};

// Заявки
export const getRequests = async (req: Request, res: Response) => {
  res.json(await adminRequests.listRequests(listRequestsQuerySchema.parse(req.query)));
};

export const getStats = async (_req: Request, res: Response) => {
  res.json(await adminRequests.getStats());
};

export const patchRequest = async (req: Request, res: Response) => {
  res.json(await adminRequests.updateRequest(idFrom(req), patchRequestSchema.parse(req.body ?? {})));
};

// Услуги
export const getServices = async (_req: Request, res: Response) => {
  res.json(await services.listAdminServices());
};

export const postService = async (req: Request, res: Response) => {
  res.status(201).json(await services.createService(createServiceSchema.parse(req.body ?? {})));
};

export const patchService = async (req: Request, res: Response) => {
  res.json(await services.updateService(idFrom(req), patchServiceSchema.parse(req.body ?? {})));
};

export const removeService = async (req: Request, res: Response) => {
  await services.softDeleteService(idFrom(req));
  res.status(204).end();
};
