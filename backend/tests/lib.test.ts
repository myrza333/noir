import { describe, expect, it } from "vitest";
import { createRequestSchema, phoneDigits } from "../src/lib/validation";
import { generateToken, hashToken } from "../src/lib/tokens";

const errorsOf = (name: string, phone: string) => {
  const r = createRequestSchema.safeParse({ serviceId: 1, name, phone });
  if (r.success) return {};
  return Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message]));
};

describe("validation", () => {
  it("requires name and phone", () => {
    expect(errorsOf("", "")).toEqual({ name: "Введите имя", phone: "Введите номер телефона" });
  });

  it("name must have more than 2 letters", () => {
    expect(errorsOf("Ан", "+996 000 123 456").name).toBe("Имя должно быть длиннее 2 букв");
    expect(errorsOf("А 1 2", "+996 000 123 456").name).toBe("Имя должно быть длиннее 2 букв");
    expect(errorsOf("Азамат", "+996 000 123 456")).toEqual({});
  });

  it("phone needs at least 7 digits", () => {
    expect(errorsOf("Азамат", "12345").phone).toBe("Номер должен содержать не меньше 7 цифр");
    expect(errorsOf("Азамат", "123-45-67")).toEqual({});
  });

  it("phoneDigits keeps only digits", () => {
    expect(phoneDigits("+996 (000) 12-34")).toBe("9960001234");
  });
});

describe("tokens", () => {
  it("generates long unique tokens", () => {
    const a = generateToken();
    expect(a.length).toBeGreaterThanOrEqual(43);
    expect(generateToken()).not.toBe(a);
  });

  it("hashes deterministically to 64 hex chars", () => {
    expect(hashToken("x")).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken("x")).toBe(hashToken("x"));
  });
});
