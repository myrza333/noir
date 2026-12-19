import crypto from "node:crypto";

/** Случайный секрет (ключ отмены, токен сессии): 32 байта, base64url. */
export const generateToken = () => crypto.randomBytes(32).toString("base64url");

/** В базе храним только SHA-256 от токена: утечка базы не даёт доступа к сессиям и заявкам. */
export const hashToken = (token: string) => crypto.createHash("sha256").update(token).digest("hex");
