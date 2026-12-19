import type { Request, Response } from "express";
import { listVisibleServices } from "../services/services.service";

export const getServices = async (_req: Request, res: Response) => {
  res.json(await listVisibleServices());
};
