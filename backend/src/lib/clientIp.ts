import type { Request } from "express";
import { ipKeyGenerator } from "express-rate-limit";

const toKey = (ip: string | undefined) => ipKeyGenerator(ip?.trim() || "unknown");

export const visitorKey = (req: Request) => toKey(req.get("x-forwarded-for")?.split(",")[0] || req.ip);

export const connectionKey = (req: Request) => toKey(req.get("cf-connecting-ip") || req.ip);
