import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import app from "../src/app";
import { pool } from "../src/config/db";
import { createAdmin, resetDb } from "./helpers";

let agent: ReturnType<typeof request.agent>;

beforeEach(async () => {
  await resetDb();
  await createAdmin("barber@example.com", "secret123");
  agent = request.agent(app);
  await agent.post("/api/admin/login").send({ email: "barber@example.com", password: "secret123" }).expect(200);
});
afterAll(() => pool.end());

const newRequest = (phone = "+996 000 123 456", serviceId = 1, name = "Азамат") =>
  request(app).post("/api/requests").send({ serviceId, name, phone }).expect(201);

describe("admin API", () => {
  it("requires login", async () => {
    const anon = request(app);
    expect((await anon.get("/api/admin/requests")).status).toBe(401);
    expect((await anon.get("/api/admin/stats")).status).toBe(401);
    expect((await anon.patch("/api/admin/requests/1").send({ status: "booked" })).status).toBe(401);
    expect((await anon.get("/api/admin/services")).status).toBe(401);
    expect((await anon.post("/api/admin/services").send({ title: "X", price: 1, durationMin: 10 })).status).toBe(401);
    expect((await anon.delete("/api/admin/services/1")).status).toBe(401);
  });

  it("lists requests and marks new as seen", async () => {
    await newRequest();
    expect((await agent.get("/api/admin/stats")).body.unseen).toBe(1);

    const first = await agent.get("/api/admin/requests");
    expect(first.body).toHaveLength(1);
    expect(first.body[0]).toMatchObject({
      name: "Азамат",
      serviceTitle: "Мужская стрижка",
      status: "pending",
      isNew: true,
      note: "",
    });

    const second = await agent.get("/api/admin/requests");
    expect(second.body[0].isNew).toBe(false);
    expect((await agent.get("/api/admin/stats")).body).toEqual({ unseen: 0, pending: 1, booked: 0, cancelled: 0 });
  });

  it("filters by status and searches by name or phone digits", async () => {
    await newRequest("+996 000 123 456", 1, "Азамат");
    const { body } = await newRequest("+996 000 777 888", 2, "Бекзат");
    await agent.patch(`/api/admin/requests/${body.request.id}`).send({ status: "booked" }).expect(200);

    const booked = await agent.get("/api/admin/requests?status=booked");
    expect(booked.body.map((r: { name: string }) => r.name)).toEqual(["Бекзат"]);

    const byPhone = await agent.get("/api/admin/requests").query({ q: "123 456" });
    expect(byPhone.body.map((r: { name: string }) => r.name)).toEqual(["Азамат"]);

    const byName = await agent.get("/api/admin/requests").query({ q: "бекз" });
    expect(byName.body.map((r: { name: string }) => r.name)).toEqual(["Бекзат"]);
  });

  it("patches status and note, rejects unknown status", async () => {
    const { body } = await newRequest();
    const id = body.request.id;
    const res = await agent.patch(`/api/admin/requests/${id}`).send({ status: "booked", note: "пт, 15:00" });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: "booked", note: "пт, 15:00" });

    expect((await agent.patch(`/api/admin/requests/${id}`).send({ status: "done" })).status).toBe(400);
    expect((await agent.patch("/api/admin/requests/9999").send({ status: "booked" })).status).toBe(404);
    expect((await agent.patch("/api/admin/requests/abc").send({ status: "booked" })).status).toBe(404);
  });

  it("clears the cancelled-by-client mark only when the request is reopened", async () => {
    const { body } = await newRequest();
    const id = body.request.id;
    await request(app).post("/api/requests/mine/cancel").set("X-Cancel-Token", body.cancelToken).expect(200);

    const noted = await agent.patch(`/api/admin/requests/${id}`).send({ note: "не берёт трубку" });
    expect(noted.body).toMatchObject({ status: "cancelled", cancelledByClient: true });

    const reopened = await agent.patch(`/api/admin/requests/${id}`).send({ status: "booked" });
    expect(reopened.body).toMatchObject({ status: "booked", cancelledByClient: false });
  });

  it("creates hidden service, edits and soft-deletes", async () => {
    const created = await agent
      .post("/api/admin/services")
      .send({ title: "Камуфляж седины", price: 900, durationMin: 30 });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      title: "Камуфляж седины",
      isVisible: false,
      image: "/images/about-tools.jpg",
    });
    const id = created.body.id;

    expect((await request(app).get("/api/services")).body).toHaveLength(3);

    const edited = await agent.patch(`/api/admin/services/${id}`).send({ price: 1000, isVisible: true });
    expect(edited.body).toMatchObject({ price: 1000, isVisible: true });
    expect((await request(app).get("/api/services")).body).toHaveLength(4);

    expect((await agent.delete(`/api/admin/services/${id}`)).status).toBe(204);
    expect((await request(app).get("/api/services")).body).toHaveLength(3);
    expect((await agent.get("/api/admin/services")).body).toHaveLength(3);
    expect((await agent.delete(`/api/admin/services/${id}`)).status).toBe(404);
  });

  it("validates service fields", async () => {
    const res = await agent.post("/api/admin/services").send({ title: "Я", price: -5, durationMin: 2 });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.errors).sort()).toEqual(["durationMin", "price", "title"]);
  });

  it("deleted service keeps request history", async () => {
    await newRequest("+996 000 123 456", 2);
    await agent.delete("/api/admin/services/2").expect(204);
    const { body } = await agent.get("/api/admin/requests");
    expect(body[0].serviceTitle).toBe("Стрижка бороды");
  });
});
