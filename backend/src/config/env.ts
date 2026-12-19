import fs from "node:fs";
import path from "node:path";

// Тесты (vitest ставит NODE_ENV=test) и скрипты с флагом --test
// работают с отдельной базой из .env.test, чтобы не трогать рабочие данные.
export const isTest = process.env.NODE_ENV === "test" || process.argv.includes("--test");

const envFile = path.resolve(process.cwd(), isTest ? ".env.test" : ".env");
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Не задана переменная окружения ${name} (см. ${path.basename(envFile)})`);
  return value;
};

export const env = {
  port: Number(process.env.PORT ?? 5000),
  databaseUrl: required("DATABASE_URL"),
  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD,
  isProd: process.env.NODE_ENV === "production",
  isTest,
};
