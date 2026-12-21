import { Pool, type QueryResultRow } from "pg";
import { env } from "./env";

export const pool = new Pool({ connectionString: env.databaseUrl });

pool.on("error", (err) => {
  console.error("Соединение с базой закрыто:", err.message);
});

export const isDuplicateError = (err: unknown) => (err as { code?: string }).code === "23505";

export const query = <T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) =>
  pool.query<T>(text, params);
