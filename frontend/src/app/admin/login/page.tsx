import Link from "next/link";
import LoginForm from "@/components/admin/LoginForm";
import Logo from "@/components/ui/Logo";
import { Lock } from "@/components/ui/Icons";
import styles from "@/components/admin/LoginForm.module.scss";

export default function AdminLoginPage() {
  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.top}>
          <Logo href="/" />
          <span className={styles.lock}>
            <Lock />
          </span>
          <h1 className={styles.title}>Вход в панель</h1>
          <p className={styles.subtitle}>Только для администратора NOIR</p>
        </div>

        <LoginForm />

        <Link href="/" className={styles.back}>
          ← Вернуться на сайт
        </Link>
      </div>
    </main>
  );
}
