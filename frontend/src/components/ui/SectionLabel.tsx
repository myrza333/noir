import styles from "./SectionLabel.module.scss";

export default function SectionLabel({ children }: { children: React.ReactNode }) {
  return <span className={styles.label}>{children}</span>;
}
