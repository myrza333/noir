import { afterAll, expect, it, vi } from "vitest";
import { pool } from "../src/config/db";

afterAll(() => pool.end());

it("dropped idle connection does not crash the server", () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  expect(() => pool.emit("error", new Error("terminated"), undefined as never)).not.toThrow();
  expect(log).toHaveBeenCalled();
  log.mockRestore();
});
