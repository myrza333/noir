import type { Request } from "express";
import { ipKeyGenerator } from "express-rate-limit";

// Путь запроса: клиент → Vercel → Cloudflare/Render → этот сервер.
const toKey = (ip: string | undefined) => ipKeyGenerator(ip?.trim() || "unknown");

/**
 * Адрес посетителя — первый в X-Forwarded-For. Vercel ставит его сам, подделать через сайт нельзя.
 * При запросе прямо на Render заголовок можно подделать, поэтому для входа есть ещё connectionKey.
 */
export const visitorKey = (req: Request) => toKey(req.get("x-forwarded-for")?.split(",")[0] || req.ip);

/** Кто реально подключился к Render (посетитель или сервер Vercel). Ставит Cloudflare, клиент подменить не может. */
export const connectionKey = (req: Request) => toKey(req.get("cf-connecting-ip") || req.ip);
