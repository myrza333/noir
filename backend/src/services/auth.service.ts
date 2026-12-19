import bcrypt from "bcryptjs";
import { query } from "../config/db";
import { generateToken, hashToken } from "../lib/tokens";

const DAY_MS = 24 * 60 * 60 * 1000;
export const REMEMBER_MS = 30 * DAY_MS;
export const SHORT_SESSION_MS = DAY_MS;

// Хеш-заглушка: если email не найден, всё равно тратим время на bcrypt,
// чтобы по скорости ответа нельзя было понять, существует ли такой email.
const DUMMY_HASH = bcrypt.hashSync("dummy-password", 12);

/** Проверяет email и пароль. Возвращает id админа или null. */
export async function verifyCredentials(email: string, password: string): Promise<{ id: number; email: string } | null> {
  const { rows } = await query<{ id: number; email: string; password_hash: string }>(
    "select id, email, password_hash from admins where email = $1",
    [email.trim().toLowerCase()],
  );
  const admin = rows[0];
  const ok = await bcrypt.compare(password, admin?.password_hash ?? DUMMY_HASH);
  return admin && ok ? { id: admin.id, email: admin.email } : null;
}

/** Создаёт сессию. Возвращает токен для cookie (в базе — только его хеш). */
export async function createSession(adminId: number, remember: boolean) {
  const token = generateToken();
  const ttl = remember ? REMEMBER_MS : SHORT_SESSION_MS;
  await query("insert into sessions (token_hash, admin_id, expires_at) values ($1, $2, now() + $3 * interval '1 millisecond')", [
    hashToken(token),
    adminId,
    ttl,
  ]);
  // Заодно убираем просроченные сессии, чтобы таблица не росла.
  await query("delete from sessions where expires_at < now()");
  return { token, ttl };
}

/** Админ по токену из cookie, если сессия жива. */
export async function getSessionAdmin(token: string): Promise<{ id: number; email: string } | null> {
  const { rows } = await query<{ id: number; email: string }>(
    `select a.id, a.email from sessions s join admins a on a.id = s.admin_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [hashToken(token)],
  );
  return rows[0] ?? null;
}

export async function deleteSession(token: string) {
  await query("delete from sessions where token_hash = $1", [hashToken(token)]);
}
