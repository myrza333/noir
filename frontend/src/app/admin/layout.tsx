import type { Metadata } from "next";

// Админка скрыта от поисковиков; на сайте на неё нет ни одной ссылки.
export const metadata: Metadata = {
  title: "Панель управления — NOIR",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
