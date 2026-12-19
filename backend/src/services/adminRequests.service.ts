import { pool, query } from "../config/db";
import { HttpError } from "../lib/httpError";
import type { RequestStatus } from "../lib/validation";
import { REQUEST_SELECT, toPublicRequest, type PublicRequest, type RequestRow } from "./requests.service";

export type AdminRequest = PublicRequest & { note: string; cancelledByClient: boolean; isNew: boolean };

const toAdminRequest = (r: RequestRow): AdminRequest => ({
  ...toPublicRequest(r),
  note: r.note,
  cancelledByClient: r.cancelled_by_client,
  isNew: r.seen_at === null,
});

/**
 * Список заявок для барбера. Возвращённые непросмотренные заявки приходят с isNew: true
 * и в той же транзакции помечаются просмотренными — в следующий раз они уже не «новые».
 */
export async function listRequests(filter: { status?: RequestStatus; q?: string }): Promise<AdminRequest[]> {
  const where: string[] = [];
  const params: unknown[] = [];

  if (filter.status) {
    params.push(filter.status);
    where.push(`r.status = $${params.length}`);
  }
  if (filter.q) {
    const digits = filter.q.replace(/\D/g, "");
    params.push(`%${filter.q}%`);
    const nameCond = `r.name ilike $${params.length}`;
    if (digits) {
      params.push(`%${digits}%`);
      where.push(`(${nameCond} or r.phone_digits like $${params.length})`);
    } else {
      where.push(nameCond);
    }
  }

  const whereSql = where.length ? `where ${where.join(" and ")}` : "";
  const sql = `${REQUEST_SELECT} ${whereSql} order by r.created_at desc, r.id desc limit 500`;

  const client = await pool.connect();
  try {
    await client.query("begin");
    const { rows } = await client.query<RequestRow>(sql, params);
    const unseen = rows.filter((r) => r.seen_at === null).map((r) => r.id);
    if (unseen.length) await client.query("update requests set seen_at = now() where id = any($1)", [unseen]);
    await client.query("commit");
    return rows.map(toAdminRequest);
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
}

export async function getStats() {
  const { rows } = await query<{ unseen: number; pending: number; booked: number; cancelled: number }>(`
    select
      count(*) filter (where seen_at is null)::int      as unseen,
      count(*) filter (where status = 'pending')::int   as pending,
      count(*) filter (where status = 'booked')::int    as booked,
      count(*) filter (where status = 'cancelled')::int as cancelled
    from requests`);
  return rows[0]!;
}

export async function updateRequest(id: number, patch: { status?: RequestStatus; note?: string }): Promise<AdminRequest> {
  try {
    const { rows } = await query<{ id: number }>(
      `update requests set
         status = coalesce($2, status),
         note = coalesce($3, note),
         -- если барбер снова открыл отменённую клиентом заявку, пометка снимается
         cancelled_by_client = case when $2::text is not null and $2::text <> 'cancelled' then false else cancelled_by_client end,
         updated_at = now()
       where id = $1 returning id`,
      [id, patch.status ?? null, patch.note ?? null],
    );
    if (!rows[0]) throw new HttpError(404, "Заявка не найдена");
  } catch (err) {
    if ((err as { code?: string }).code === "23505")
      throw new HttpError(409, "У этого номера уже есть другая активная заявка");
    throw err;
  }
  const { rows } = await query<RequestRow>(`${REQUEST_SELECT} where r.id = $1`, [id]);
  return toAdminRequest(rows[0]!);
}
