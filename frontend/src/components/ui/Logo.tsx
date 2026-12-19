import styles from "./Logo.module.scss";

export default function Logo({ href = "#home" }: { href?: string }) {
  return (
    <a href={href} className={styles.logo} aria-label="NOIR Barbershop — на главную">
      <span className={styles.word}>
        NOIR<span className={styles.dot}>.</span>
      </span>
      <span className={styles.sub}>BARBERSHOP</span>
    </a>
  );
}
