import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // Тесты работают с одной базой — запускаем файлы по очереди.
    fileParallelism: false,
  },
});
