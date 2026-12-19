import { Pool, type QueryResultRow } from "pg";
import { env } from "./env";

// Один пул соединений на всё приложение.
// Для Neon в DATABASE_URL добавляется ?sslmode=require — pg включит SSL сам.
export const pool = new Pool({ connectionString: env.databaseUrl });

// Neon «засыпает» и закрывает простаивающие соединения. Без этого обработчика
// такое событие уронило бы весь сервер; с ним пул просто откроет новое соединение.
pool.on("error", (err) => {
  console.error("Соединение с базой закрыто:", err.message);
});

export const query = <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) =>
  pool.query<T>(text, params);
