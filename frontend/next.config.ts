import type { NextConfig } from "next";

// На Vercel адрес бэкенда обязателен: без него сайт молча обращался бы к localhost.
if (process.env.VERCEL && !process.env.API_URL) {
  throw new Error("Не задана переменная API_URL (адрес бэкенда на Render, без / в конце)");
}

const API_URL = (process.env.API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
};

export default nextConfig;
