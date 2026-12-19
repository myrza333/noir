"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import { ArrowUpRight, Lock, Mail } from "@/components/ui/Icons";
import { adminKeys, useMe } from "@/hooks/useAdmin";
import { apiError } from "@/lib/apiError";
import { login } from "@/services/admin.api";
import f from "./forms.module.scss";
import styles from "./LoginForm.module.scss";

export default function LoginForm() {
  const router = useRouter();
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const { data: me } = useMe();

  // Уже вошли (cookie действительна) — сразу в панель.
  useEffect(() => {
    if (me) router.replace("/admin");
  }, [me, router]);

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      qc.setQueryData(adminKeys.me, data);
      router.replace("/admin");
    },
    onError: (err) => setError(apiError(err).message),
  });

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        if (mutation.isPending) return;
        const data = new FormData(e.currentTarget);
        const email = String(data.get("email") ?? "").trim();
        const password = String(data.get("password") ?? "");
        if (!email || !password) return setError("Введите email и пароль");
        setError(null);
        mutation.mutate({ email, password, remember: data.get("remember") === "on" });
      }}
    >
      <label className={f.field}>
        <span>Email</span>
        <span className={f.inputWrap}>
          <Mail />
          <input
            className={f.input}
            type="email"
            name="email"
            placeholder="admin@example.com"
            autoComplete="username"
            required
          />
        </span>
      </label>
      <label className={f.field}>
        <span>Пароль</span>
        <span className={f.inputWrap}>
          <Lock />
          <input
            className={f.input}
            type="password"
            name="password"
            placeholder="••••••••"
            autoComplete="current-password"
            required
          />
        </span>
      </label>
      <div className={styles.row}>
        <label className={f.checkbox}>
          <input type="checkbox" name="remember" defaultChecked />
          Запомнить на 30 дней
        </label>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <Button
        type="submit"
        className={styles.submit}
        icon={<ArrowUpRight />}
        iconBadge
        disabled={mutation.isPending}
      >
        {mutation.isPending ? "Входим…" : "Войти"}
      </Button>
    </form>
  );
}
