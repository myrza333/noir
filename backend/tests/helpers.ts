import { query } from "../src/config/db";
import { runMigrations } from "../src/db/migrate";
import { seed, upsertAdmin } from "../src/db/seed";

let migrated = false;

/** Чистая тестовая база: таблицы на месте, данные сброшены, три услуги заново. */
export async function resetDb() {
  if (!migrated) {
    await runMigrations();
    migrated = true;
  }
  await query("truncate sessions, admins, requests, services restart identity cascade");
  await seed();
}

export const createAdmin = (email: string, password: string) => upsertAdmin(email, password);
