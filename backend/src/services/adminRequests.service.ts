import { isDuplicateError, query } from "../config/db";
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

export async function listRequests(filter: { status?: RequestStatus; q?: string }): Promise<AdminRequest[]> {
  const status = filter.status ?? null;
  const name = filter.q ? `%${filter.q}%` : null;
  const digits = filter.q?.replace(/\D/g, "");
  const phone = digits ? `%${digits}%` : null;

  const { rows } = await query<RequestRow>(
    `${REQUEST_SELECT}
     where ($1::text is null or r.status = $1)
       and ($2::text is null or r.name ilike $2 or r.phone_digits like $3)
     order by r.created_at desc, r.id desc
     limit 500`,
    [status, name, phone],
  );

  const unseenIds = rows.filter((r) => r.seen_at === null).map((r) => r.id);
  if (unseenIds.length) await query("update requests set seen_at = now() where id = any($1)", [unseenIds]);

  return rows.map(toAdminRequest);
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

export async function updateRequest(
  id: number,
  patch: { status?: RequestStatus; note?: string },
): Promise<AdminRequest> {
  const reopened = patch.status !== undefined && patch.status !== "cancelled";
  try {
    const { rows } = await query<{ id: number }>(
      `update requests set
         status = coalesce($2, status),
         note = coalesce($3, note),
         cancelled_by_client = cancelled_by_client and not $4,
         updated_at = now()
       where id = $1 returning id`,
      [id, patch.status ?? null, patch.note ?? null, reopened],
    );
    if (!rows[0]) throw new HttpError(404, "Заявка не найдена");
  } catch (err) {
    if (isDuplicateError(err)) throw new HttpError(409, "У этого номера уже есть другая активная заявка");
    throw err;
  }
  const { rows } = await query<RequestRow>(`${REQUEST_SELECT} where r.id = $1`, [id]);
  return toAdminRequest(rows[0]!);
}
