import { query } from "../config/db";
import { HttpError } from "../lib/httpError";

export type PublicService = {
  id: number;
  title: string;
  price: number;
  durationMin: number;
  image: string;
};

export type AdminService = PublicService & { isVisible: boolean; sortOrder: number };

type ServiceRow = {
  id: number;
  title: string;
  price: number;
  duration_min: number;
  image: string;
  is_visible: boolean;
  sort_order: number;
};

export const toPublicService = (r: ServiceRow): PublicService => ({
  id: r.id,
  title: r.title,
  price: r.price,
  durationMin: r.duration_min,
  image: r.image,
});

export const toAdminService = (r: ServiceRow): AdminService => ({
  ...toPublicService(r),
  isVisible: r.is_visible,
  sortOrder: r.sort_order,
});

/** Услуги для сайта: только видимые и не удалённые. */
export async function listVisibleServices(): Promise<PublicService[]> {
  const { rows } = await query<ServiceRow>(
    "select * from services where is_visible and deleted_at is null order by sort_order, id",
  );
  return rows.map(toPublicService);
}

/** Можно ли сейчас записаться на услугу. */
export async function isServiceBookable(id: number): Promise<boolean> {
  const { rowCount } = await query("select 1 from services where id = $1 and is_visible and deleted_at is null", [id]);
  return Boolean(rowCount);
}

// ---- Админка ----

export const DEFAULT_SERVICE_IMAGE = "/images/about-tools.jpg";

export async function listAdminServices(): Promise<AdminService[]> {
  const { rows } = await query<ServiceRow>("select * from services where deleted_at is null order by sort_order, id");
  return rows.map(toAdminService);
}

/** Новая услуга создаётся скрытой, чтобы недописанная карточка не появилась на сайте. */
export async function createService(input: { title: string; price: number; durationMin: number }): Promise<AdminService> {
  const { rows } = await query<ServiceRow>(
    `insert into services (title, price, duration_min, image, is_visible, sort_order)
     values ($1, $2, $3, $4, false, (select coalesce(max(sort_order), 0) + 1 from services))
     returning *`,
    [input.title, input.price, input.durationMin, DEFAULT_SERVICE_IMAGE],
  );
  return toAdminService(rows[0]!);
}

export async function updateService(
  id: number,
  patch: Partial<{ title: string; price: number; durationMin: number; isVisible: boolean; sortOrder: number }>,
): Promise<AdminService> {
  const { rows } = await query<ServiceRow>(
    `update services set
       title        = coalesce($2, title),
       price        = coalesce($3, price),
       duration_min = coalesce($4, duration_min),
       is_visible   = coalesce($5, is_visible),
       sort_order   = coalesce($6, sort_order),
       updated_at   = now()
     where id = $1 and deleted_at is null
     returning *`,
    [id, patch.title ?? null, patch.price ?? null, patch.durationMin ?? null, patch.isVisible ?? null, patch.sortOrder ?? null],
  );
  if (!rows[0]) throw new HttpError(404, "Услуга не найдена");
  return toAdminService(rows[0]);
}

/** «Мягкое» удаление: услуга пропадает везде, но старые заявки сохраняют её название. */
export async function softDeleteService(id: number): Promise<void> {
  const { rowCount } = await query(
    "update services set deleted_at = now(), is_visible = false, updated_at = now() where id = $1 and deleted_at is null",
    [id],
  );
  if (!rowCount) throw new HttpError(404, "Услуга не найдена");
}
