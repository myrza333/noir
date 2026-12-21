import bcrypt from "bcryptjs";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { pool, query } from "../src/config/db";
import { seed } from "../src/db/seed";
import { createAdmin, resetDb } from "./helpers";

beforeEach(resetDb);
afterAll(() => pool.end());

describe("database", () => {
  it("migrations create all tables", async () => {
    for (const table of ["services", "requests", "admins", "sessions"]) {
      const { rows } = await query<{ t: string | null }>("select to_regclass($1) as t", [`public.${table}`]);
      expect(rows[0]!.t).toBe(table);
    }
  });

  it("seed inserts three services once", async () => {
    await seed();
    const { rows } = await query<{ count: string }>("select count(*) from services");
    expect(Number(rows[0]!.count)).toBe(3);
  });

  it("stores bcrypt hash, not plain password", async () => {
    await createAdmin("a@example.com", "secret123");
    const { rows } = await query<{ password_hash: string }>("select password_hash from admins where email = $1", [
      "a@example.com",
    ]);
    const hash = rows[0]!.password_hash;
    expect(hash).not.toBe("secret123");
    expect(hash.startsWith("$2")).toBe(true);
    expect(await bcrypt.compare("secret123", hash)).toBe(true);
  });
});
