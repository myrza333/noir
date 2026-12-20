"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { Phone } from "@/components/ui/Icons";
import { usePatchRequest } from "@/hooks/useAdmin";
import { apiError } from "@/lib/apiError";
import { formatRequestDate } from "@/lib/formatDate";
import { telHref } from "@/lib/telHref";
import type { AdminRequest, RequestStatus } from "@/services/admin.api";
import Sheet from "./Sheet";
import StatusBadge from "./StatusBadge";
import f from "./forms.module.scss";
import styles from "./Sheet.module.scss";

/** Заявка на телефоне: позвонить, вписать время, записать или отменить. */
export default function RequestSheet({ request: r, onClose }: { request: AdminRequest; onClose: () => void }) {
  const patch = usePatchRequest();
  const [note, setNote] = useState(r.note);
  const [error, setError] = useState<string | null>(null);

  const save = (status?: RequestStatus) => {
    if (patch.isPending) return;
    const text = note.trim();
    const body = { ...(status && { status }), ...(text !== r.note && { note: text }) };
    if (Object.keys(body).length === 0) return onClose();
    setError(null);
    patch.mutate({ id: r.id, ...body }, { onSuccess: onClose, onError: (err) => setError(apiError(err).message) });
  };

  const handleClose = () => {
    if (note.trim() !== r.note && !window.confirm("Закрыть без сохранения времени визита?")) return;
    onClose();
  };

  const handleCancel = () => {
    if (window.confirm(`Отменить заявку: ${r.name}?`)) save("cancelled");
  };

  return (
    <Sheet title={r.name} onClose={handleClose}>
      <div className={styles.meta}>
        <StatusBadge status={r.status} byClient={r.cancelledByClient} />
        <span>{r.serviceTitle}</span>
        <span>{formatRequestDate(r.createdAt)}</span>
      </div>

      <a className={styles.phone} href={telHref(r.phone)}>
        <Phone />
        {r.phone}
        <span>Позвонить</span>
      </a>

      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          save(r.status === "pending" ? "booked" : undefined);
        }}
      >
        <label className={f.field}>
          <span>Время визита или заметка</span>
          <input
            className={f.input}
            value={note}
            maxLength={200}
            placeholder="пт, 15:00"
            enterKeyHint="done"
            onChange={(e) => setNote(e.target.value)}
          />
        </label>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.actions}>
          {r.status !== "cancelled" && (
            <Button variant="ghost" disabled={patch.isPending} onClick={handleCancel}>
              Отменить
            </Button>
          )}
          <Button type="submit" disabled={patch.isPending}>
            {r.status === "pending" ? "Записать" : "Сохранить"}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
