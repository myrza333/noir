import { ipKeyGenerator } from "express-rate-limit";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import app from "../src/app";
import { pool, query } from "../src/config/db";
import { loginLimit } from "../src/middlewares/rateLimits";
import { createAdmin, resetDb } from "./helpers";

const EMAIL = "barber@example.com";
const PASSWORD = "secret123";

beforeEach(async () => {
  await resetDb();
  await createAdmin(EMAIL, PASSWORD);
  for (const ip of ["::ffff:127.0.0.1", "127.0.0.1", "::1"])
    await loginLimit.resetKey(`${ipKeyGenerator(ip)}|${EMAIL}`);
});
afterAll(() => pool.end());

const login = (body: object) => request(app).post("/api/admin/login").send(body);
const cookieOf = (res: request.Response) => {
  const raw = res.headers["set-cookie"] as unknown as string[] | undefined;
  return raw?.find((c) => c.startsWith("noir_session=")) ?? "";
};

describe("admin auth", () => {
  it("login sets httpOnly cookie", async () => {
    const res = await login({ email: EMAIL, password: PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ email: EMAIL });
    const cookie = cookieOf(res);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).not.toContain("Max-Age");
  });

  it("remember keeps cookie for 30 days", async () => {
    const res = await login({ email: EMAIL, password: PASSWORD, remember: true });
    expect(cookieOf(res)).toContain("Max-Age=2592000");
  });

  it("email is case-insensitive", async () => {
    expect((await login({ email: "  Barber@Example.com ", password: PASSWORD })).status).toBe(200);
  });

  it("wrong password and unknown email return the same 401", async () => {
    const a = await login({ email: EMAIL, password: "nope" });
    const b = await login({ email: "nobody@example.com", password: PASSWORD });
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.body.message).toBe("Неверный email или пароль");
    expect(b.body.message).toBe(a.body.message);
  });

  it("blocks after 5 failed attempts", async () => {
    for (let i = 0; i < 5; i++) expect((await login({ email: EMAIL, password: "nope" })).status).toBe(401);
    const res = await login({ email: EMAIL, password: PASSWORD });
    expect(res.status).toBe(429);
    expect(res.body.message).toBe("Слишком много попыток. Попробуйте через 15 минут.");
  });

  it("me returns email with cookie and 401 without", async () => {
    const cookie = cookieOf(await login({ email: EMAIL, password: PASSWORD }));
    const ok = await request(app).get("/api/admin/me").set("Cookie", cookie);
    expect(ok.status).toBe(200);
    expect(ok.body).toEqual({ email: EMAIL });
    expect((await request(app).get("/api/admin/me")).status).toBe(401);
    expect((await request(app).get("/api/admin/me").set("Cookie", "noir_session=garbage")).status).toBe(401);
  });

  it("me returns 401 for expired session", async () => {
    const cookie = cookieOf(await login({ email: EMAIL, password: PASSWORD }));
    await query("update sessions set expires_at = now() - interval '1 minute'");
    expect((await request(app).get("/api/admin/me").set("Cookie", cookie)).status).toBe(401);
  });

  it("logout deletes session", async () => {
    const cookie = cookieOf(await login({ email: EMAIL, password: PASSWORD }));
    expect((await request(app).post("/api/admin/logout").set("Cookie", cookie)).status).toBe(204);
    expect((await request(app).get("/api/admin/me").set("Cookie", cookie)).status).toBe(401);
  });

  it("stores only token hash", async () => {
    const cookie = cookieOf(await login({ email: EMAIL, password: PASSWORD }));
    const token = decodeURIComponent(cookie.split(";")[0]!.split("=")[1]!);
    const { rows } = await query<{ token_hash: string }>("select token_hash from sessions");
    expect(rows).toHaveLength(1);
    expect(rows[0]!.token_hash).not.toBe(token);
  });
});
