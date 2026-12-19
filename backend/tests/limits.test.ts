import request from "supertest";
import { afterAll, expect, it } from "vitest";
import app from "../src/app";
import { pool } from "../src/config/db";

afterAll(() => pool.end());

// Пустой пароль: сервер отвечает 401 сразу, без медленного bcrypt.
const attempt = (email: string, visitor: string, connection: string) =>
  request(app)
    .post("/api/admin/login")
    .set("X-Forwarded-For", `${visitor}, 10.0.0.1`)
    .set("CF-Connecting-IP", connection)
    .send({ email, password: "" })
    .then((r) => r.status);

it("one visitor's failed logins do not block another visitor behind the same proxy", async () => {
  for (let i = 0; i < 5; i++) expect(await attempt("a@example.com", "203.0.113.1", "198.51.100.1")).toBe(401);
  expect(await attempt("a@example.com", "203.0.113.1", "198.51.100.1")).toBe(429);
  expect(await attempt("a@example.com", "203.0.113.2", "198.51.100.1")).toBe(401);
});

it("spoofed X-Forwarded-For is still capped per connection", async () => {
  for (let i = 0; i < 20; i++) expect(await attempt("b@example.com", `203.0.113.${i + 10}`, "198.51.100.2")).toBe(401);
  expect(await attempt("b@example.com", "203.0.113.99", "198.51.100.2")).toBe(429);
});
