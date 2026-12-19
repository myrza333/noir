import { z } from "zod";

// Те же правила, что в форме на сайте (frontend/src/lib/validation.ts).
// В браузере — для удобства, здесь — для защиты: запрос можно отправить и в обход формы.
export const countLetters = (value: string) => (value.match(/\p{L}/gu) ?? []).length;
export const phoneDigits = (value: string) => value.replace(/\D/g, "");

export const createRequestSchema = z
  .object({
    serviceId: z.coerce.number().int().positive({ message: "Выберите услугу" }),
    name: z.string().trim().max(50, { message: "Слишком длинное имя" }).default(""),
    phone: z.string().trim().max(20, { message: "Слишком длинный номер" }).default(""),
  })
  .superRefine((data, ctx) => {
    if (!data.name) ctx.addIssue({ code: "custom", path: ["name"], message: "Введите имя" });
    else if (countLetters(data.name) <= 2)
      ctx.addIssue({ code: "custom", path: ["name"], message: "Имя должно быть длиннее 2 букв" });

    if (!data.phone) ctx.addIssue({ code: "custom", path: ["phone"], message: "Введите номер телефона" });
    else if (phoneDigits(data.phone).length < 7)
      ctx.addIssue({ code: "custom", path: ["phone"], message: "Номер должен содержать не меньше 7 цифр" });
  });

export type CreateRequestInput = z.infer<typeof createRequestSchema>;

export const requestStatusSchema = z.enum(["pending", "booked", "cancelled"]);
export type RequestStatus = z.infer<typeof requestStatusSchema>;

// ---- Админка ----

export const listRequestsQuerySchema = z.object({
  status: requestStatusSchema.optional().catch(undefined),
  q: z.string().trim().max(50).optional().catch(undefined),
});

export const patchRequestSchema = z
  .object({
    status: requestStatusSchema.optional(),
    note: z.string().trim().max(200, { message: "Заметка длиннее 200 символов" }).optional(),
  })
  .refine((d) => d.status !== undefined || d.note !== undefined, { message: "Нечего обновлять" });

const serviceFields = {
  title: z
    .string()
    .trim()
    .min(2, { message: "Название — минимум 2 символа" })
    .max(60, { message: "Название — максимум 60 символов" }),
  price: z.coerce
    .number({ message: "Укажите цену" })
    .int({ message: "Цена — целое число" })
    .min(0, { message: "Цена не может быть отрицательной" })
    .max(100000, { message: "Слишком большая цена" }),
  durationMin: z.coerce
    .number({ message: "Укажите время" })
    .int({ message: "Время — целое число минут" })
    .min(5, { message: "Минимум 5 минут" })
    .max(480, { message: "Максимум 480 минут" }),
};

export const createServiceSchema = z.object(serviceFields);

export const patchServiceSchema = z
  .object({
    ...serviceFields,
    isVisible: z.boolean(),
    sortOrder: z.coerce.number().int().min(0).max(10000),
  })
  .partial()
  .refine((d) => Object.keys(d).length > 0, { message: "Нечего обновлять" });

export const idParamSchema = z.coerce.number().int().positive();
