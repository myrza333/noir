import bcrypt from "bcryptjs";
import { pool, query } from "../config/db";
import { env } from "../config/env";

const DEFAULT_SERVICES = [
  { title: "Мужская стрижка", price: 1200, durationMin: 60, image: "/images/service-haircut.jpg" },
  { title: "Стрижка бороды", price: 800, durationMin: 40, image: "/images/service-beard.jpg" },
  { title: "Стрижка + борода", price: 1800, durationMin: 90, image: "/images/service-combo.jpg" },
];

export const BCRYPT_COST = 12;

/** Создаёт или обновляет аккаунт барбера. Пароль хранится только в виде bcrypt-хеша. */
export async function upsertAdmin(email: string, password: string): Promise<number> {
  const hash = await bcrypt.hash(password, BCRYPT_COST);
  const { rows } = await query<{ id: number }>(
    `insert into admins (email, password_hash) values ($1, $2)
     on conflict (email) do update set password_hash = excluded.password_hash
     returning id`,
    [email.trim().toLowerCase(), hash],
  );
  return rows[0]!.id;
}

/** Начальные данные: три услуги (только если таблица пуста) и аккаунт барбера из .env. */
export async function seed(): Promise<{ servicesAdded: number; admin: boolean }> {
  let servicesAdded = 0;
  const { rows } = await query<{ count: string }>("select count(*) from services");
  if (Number(rows[0]!.count) === 0) {
    for (const [i, s] of DEFAULT_SERVICES.entries()) {
      await query(
        "insert into services (title, price, duration_min, image, sort_order) values ($1, $2, $3, $4, $5)",
        [s.title, s.price, s.durationMin, s.image, i + 1],
      );
      servicesAdded++;
    }
  }

  const hasAdminCreds = Boolean(env.adminEmail && env.adminPassword && env.adminPassword !== "CHANGE_ME");
  if (hasAdminCreds) await upsertAdmin(env.adminEmail!, env.adminPassword!);

  return { servicesAdded, admin: hasAdminCreds };
}

if (require.main === module) {
  seed()
    .then(({ servicesAdded, admin }) => {
      console.log(servicesAdded ? `Добавлено услуг: ${servicesAdded}` : "Услуги уже есть");
      console.log(admin ? `Аккаунт барбера сохранён: ${env.adminEmail}` : "ADMIN_EMAIL / ADMIN_PASSWORD не заданы — аккаунт не создан");
    })
    .catch((err) => {
      console.error(err.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
