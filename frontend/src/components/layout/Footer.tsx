import Logo from "@/components/ui/Logo";
import { contacts, navLinks } from "@/data/site";
import styles from "./Footer.module.scss";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <Logo />
        <nav className={styles.nav} aria-label="Навигация в подвале">
          {navLinks.slice(1).map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
      </div>
      <div className={styles.bottom}>
        <span>© 2026 NOIR Barbershop</span>
        <span>{contacts.address}</span>
      </div>
    </footer>
  );
}
