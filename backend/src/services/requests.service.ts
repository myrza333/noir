import { query } from "../config/db";
import { HttpError } from "../lib/httpError";
import { generateToken, hashToken } from "../lib/tokens";
import { phoneDigits, type CreateRequestInput, type RequestStatus } from "../lib/validation";
import { isServiceBookable } from "./services.service";

export type PublicRequest = {
  id: number;
  serviceId: number;
  serviceTitle: string;
  name: string;
  phone: string;
  status: RequestStatus;
  createdAt: string;
};

export type RequestRow = {
  id: number;
  service_id: number;
  service_title: string;
  name: string;
  phone: string;
  status: RequestStatus;
  note: string;
  cancelled_by_client: boolean;
  seen_at: Date | null;
  created_at: Date;
};

/** Общий SELECT: заявка + название услуги (даже если услуга удалена). */
export const REQUEST_SELECT = `
  select r.*, s.title as service_title
  from requests r join services s on s.id = r.service_id`;

export const toPublicRequest = (r: RequestRow): PublicRequest => ({
  id: r.id,
  serviceId: r.service_id,
  serviceTitle: r.service_title,
  name: r.name,
  phone: r.phone,
  status: r.status,
  createdAt: r.created_at.toISOString(),
});

const ACTIVE_EXISTS_MESSAGE = "С этого номера уже есть активная заявка. Отмените её или дождитесь звонка.";

/** Создаёт заявку и возвращает ключ отмены. Сам ключ в базе не хранится — только его хеш. */
export async function createRequest(input: CreateRequestInput) {
  if (!(await isServiceBookable(input.serviceId))) throw new HttpError(400, "Услуга недоступна");

  const cancelToken = generateToken();
  try {
    const { rows } = await query<{ id: number }>(
      `insert into requests (service_id, name, phone, phone_digits, cancel_token_hash)
       values ($1, $2, $3, $4, $5) returning id`,
      [input.serviceId, input.name, input.phone, phoneDigits(input.phone), hashToken(cancelToken)],
    );
    const request = await getRequestById(rows[0]!.id);
    return { request: toPublicRequest(request!), cancelToken };
  } catch (err) {
    // 23505 — нарушение уникального индекса «одна активная заявка на номер».
    if ((err as { code?: string }).code === "23505") throw new HttpError(409, ACTIVE_EXISTS_MESSAGE);
    throw err;
  }
}

export async function getRequestById(id: number): Promise<RequestRow | null> {
  const { rows } = await query<RequestRow>(`${REQUEST_SELECT} where r.id = $1`, [id]);
  return rows[0] ?? null;
}

async function getByToken(token: string): Promise<RequestRow> {
  const { rows } = await query<RequestRow>(`${REQUEST_SELECT} where r.cancel_token_hash = $1`, [hashToken(token)]);
  if (!rows[0]) throw new HttpError(404, "Заявка не найдена");
  return rows[0];
}

export const getMyRequest = async (token: string) => toPublicRequest(await getByToken(token));

/** Отмена клиентом по ключу. Повторная отмена ничего не меняет и не считается ошибкой. */
export async function cancelMyRequest(token: string): Promise<PublicRequest> {
  const row = await getByToken(token);
  if (row.status !== "cancelled") {
    await query(
      "update requests set status = 'cancelled', cancelled_by_client = true, updated_at = now() where id = $1",
      [row.id],
    );
  }
  return toPublicRequest((await getRequestById(row.id))!);
}
