"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import Logo from "@/components/ui/Logo";
import { ExternalLink, Inbox, LogOut, Scissors } from "@/components/ui/Icons";
import { useMe, useStats } from "@/hooks/useAdmin";
import { logout } from "@/services/admin.api";
import styles from "./AdminShell.module.scss";

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const qc = useQueryClient();
  const { data: me } = useMe();
  const { data: stats } = useStats();

  const links = [
    { href: "/admin", label: "Заявки", icon: <Inbox />, count: stats?.unseen },
    { href: "/admin/services", label: "Услуги", icon: <Scissors /> },
  ];

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      qc.clear(); // забываем все данные админки в памяти браузера
      router.replace("/admin/login");
    }
  };

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <Logo href="/admin" />
          <span className={styles.tag}>Панель</span>
          <button type="button" className={styles.mobileLogout} aria-label="Выйти" onClick={handleLogout}>
            <LogOut />
          </button>
        </div>

        <nav className={styles.nav} aria-label="Разделы панели">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`${styles.link} ${pathname === l.href ? styles.active : ""}`}
              aria-current={pathname === l.href ? "page" : undefined}
            >
              {l.icon}
              {l.label}
              {l.count ? <span className={styles.count}>{l.count}</span> : null}
            </Link>
          ))}
          <a href="/" target="_blank" rel="noopener noreferrer" className={`${styles.link} ${styles.siteLink}`}>
            <ExternalLink />
            Сайт
          </a>
        </nav>

        <div className={styles.bottom}>
          <div className={styles.user}>
            Вы вошли как
            <strong>{me?.email ?? "…"}</strong>
          </div>
          <a href="/" target="_blank" rel="noopener noreferrer" className={styles.link}>
            <ExternalLink />
            Открыть сайт
          </a>
          <button type="button" className={styles.link} onClick={handleLogout}>
            <LogOut />
            Выйти
          </button>
        </div>
      </aside>

      <main className={styles.main}>{children}</main>
    </div>
  );
}
