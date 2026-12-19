import { Client } from "pg";
import { env } from "../config/env";

// Создаёт базу из DATABASE_URL, если её ещё нет (нужно только для локального PostgreSQL;
// в Neon база создаётся в панели). Подключаемся к служебной базе "postgres".
async function main() {
  const url = new URL(env.databaseUrl);
  const dbName = decodeURIComponent(url.pathname.slice(1));
  if (!/^[a-z0-9_]+$/i.test(dbName)) throw new Error(`Недопустимое имя базы: ${dbName}`);

  url.pathname = "/postgres";
  const client = new Client({ connectionString: url.toString() });
  await client.connect();
  try {
    const exists = await client.query("select 1 from pg_database where datname = $1", [dbName]);
    if (exists.rowCount) {
      console.log(`База ${dbName} уже существует`);
    } else {
      await client.query(`create database "${dbName}"`);
      console.log(`База ${dbName} создана`);
    }
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
