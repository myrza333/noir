"use client";

import { useEffect, useState } from "react";
import Logo from "@/components/ui/Logo";
import { ArrowUpRight, Close, Menu } from "@/components/ui/Icons";
import BookingButton from "@/components/booking/BookingButton";
import { navLinks } from "@/data/site";
import styles from "./Header.module.scss";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  return (
    <>
    <header className={`${styles.header} ${scrolled || menuOpen ? styles.scrolled : ""}`}>
      <div className={styles.inner}>
        <Logo />

        <nav className={styles.nav} aria-label="Основная навигация">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className={styles.actions}>
          <BookingButton
            className={styles.cta}
            size="sm"
            icon={<ArrowUpRight />}
            iconBadge
          >
            Записаться
          </BookingButton>
          <button
            className={styles.burger}
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <Close /> : <Menu />}
          </button>
        </div>
      </div>
    </header>

      <div className={`${styles.mobile} ${menuOpen ? styles.mobileOpen : ""}`}>
        {navLinks.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)}>
            {l.label}
          </a>
        ))}
        <BookingButton className={styles.mobileCta} icon={<ArrowUpRight />}>
          Записаться
        </BookingButton>
      </div>
    </>
  );
}
