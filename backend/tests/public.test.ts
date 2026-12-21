import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import app from "../src/app";
import { pool, query } from "../src/config/db";
import { hashToken } from "../src/lib/tokens";
import { resetDb } from "./helpers";

beforeEach(resetDb);
afterAll(() => pool.end());

const valid = { serviceId: 1, name: "Азамат", phone: "+996 000 123 456" };
const create = (body: object) => request(app).post("/api/requests").send(body);

describe("GET /api/services", () => {
  it("lists visible services", async () => {
    await query("update services set is_visible = false where id = 3");
    const res = await request(app).get("/api/services");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0]).toEqual({
      id: 1,
      title: "Мужская стрижка",
      price: 1200,
      durationMin: 60,
      image: "/images/service-haircut.jpg",
    });
  });
});

describe("POST /api/requests", () => {
  it("creates request and returns cancel token", async () => {
    const res = await create(valid);
    expect(res.status).toBe(201);
    expect(res.body.request).toMatchObject({
      serviceId: 1,
      serviceTitle: "Мужская стрижка",
      status: "pending",
      name: "Азамат",
    });
    expect(typeof res.body.cancelToken).toBe("string");

    const { rows } = await query<{ cancel_token_hash: string }>("select cancel_token_hash from requests");
    expect(rows[0]!.cancel_token_hash).toBe(hashToken(res.body.cancelToken));
    expect(rows[0]!.cancel_token_hash).not.toBe(res.body.cancelToken);
  });

  it("validates name and phone", async () => {
    const res = await create({ serviceId: 1, name: "Ан", phone: "123" });
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual({
      name: "Имя должно быть длиннее 2 букв",
      phone: "Номер должен содержать не меньше 7 цифр",
    });
  });

  it("rejects second active request for same digits", async () => {
    expect((await create(valid)).status).toBe(201);
    const res = await create({ ...valid, phone: "996000123456" });
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/уже есть активная заявка/);
  });

  it("allows new request after cancel", async () => {
    const first = await create(valid);
    await request(app).post("/api/requests/mine/cancel").set("X-Cancel-Token", first.body.cancelToken);
    expect((await create(valid)).status).toBe(201);
  });

  it("rejects hidden service", async () => {
    await query("update services set is_visible = false where id = 1");
    const res = await create(valid);
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Услуга недоступна");
  });
});

describe("client request by token", () => {
  it("mine returns request by token", async () => {
    const { body } = await create(valid);
    const res = await request(app).get("/api/requests/mine").set("X-Cancel-Token", body.cancelToken);
    expect(res.status).toBe(200);
    expect(res.body.request.id).toBe(body.request.id);
  });

  it("mine returns 404 for unknown token", async () => {
    const res = await request(app).get("/api/requests/mine").set("X-Cancel-Token", "garbage");
    expect(res.status).toBe(404);
    expect((await request(app).get("/api/requests/mine")).status).toBe(404);
  });

  it("cancel by token sets cancelled_by_client", async () => {
    const { body } = await create(valid);
    const cancel = () => request(app).post("/api/requests/mine/cancel").set("X-Cancel-Token", body.cancelToken);
    const res = await cancel();
    expect(res.status).toBe(200);
    expect(res.body.request.status).toBe("cancelled");
    expect((await cancel()).status).toBe(200);

    const { rows } = await query<{ cancelled_by_client: boolean }>("select cancelled_by_client from requests");
    expect(rows[0]!.cancelled_by_client).toBe(true);
  });

  it("broken JSON body returns 400, not 500", async () => {
    const res = await request(app)
      .post("/api/requests/mine/cancel")
      .set("Content-Type", "application/json")
      .set("X-Cancel-Token", "x")
      .send("null");
    expect(res.status).toBe(400);
  });
});
