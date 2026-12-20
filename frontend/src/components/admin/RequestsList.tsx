"use client";

import { useState } from "react";
import { Phone } from "@/components/ui/Icons";
import { formatRequestDate } from "@/lib/formatDate";
import { telHref } from "@/lib/telHref";
import type { AdminRequest } from "@/services/admin.api";
import RequestSheet from "./RequestSheet";
import styles from "./CompactList.module.scss";

const PAGE = 10;

/** Вторая строка: самое важное для этого статуса. */
function Summary({ r }: { r: AdminRequest }) {
  if (r.status === "pending")
    return (
      <small>
        {r.serviceTitle} · {formatRequestDate(r.createdAt)}
      </small>
    );
  if (r.status === "booked")
    return (
      <small>
        <span className={styles.booked}>{r.note || "Записан"}</span> · {r.serviceTitle}
      </small>
    );
  return (
    <small>
      {r.cancelledByClient ? "Отменена клиентом" : "Отменена"} · {r.serviceTitle}
    </small>
  );
}

/** Заявки на телефоне: короткие строки, подробности — в окне. */
export default function RequestsList({ requests }: { requests: AdminRequest[] }) {
  const [limit, setLimit] = useState(PAGE);
  // Храним саму заявку: окно не пропадёт, если автообновление уберёт её из текущей вкладки.
  const [opened, setOpened] = useState<AdminRequest | null>(null);

  return (
    <>
      <ul className={styles.list}>
        {requests.slice(0, limit).map((r) => (
          <li key={r.id} className={styles.item}>
            <button type="button" className={styles.open} aria-haspopup="dialog" onClick={() => setOpened(r)}>
              <span className={`${styles.text} ${r.status === "cancelled" ? styles.off : ""}`}>
                <span className={styles.name}>
                  <strong>{r.name}</strong>
                  {r.isNew && <span className={styles.new}>Новая</span>}
                </span>
                <Summary r={r} />
              </span>
            </button>
            <a className={styles.call} href={telHref(r.phone)} aria-label={`Позвонить: ${r.name}`}>
              <Phone />
            </a>
          </li>
        ))}
      </ul>
      {requests.length > limit && (
        <button type="button" className={styles.more} onClick={() => setLimit(limit + PAGE)}>
          Показать ещё {Math.min(PAGE, requests.length - limit)}
        </button>
      )}
      {opened && <RequestSheet key={opened.id} request={opened} onClose={() => setOpened(null)} />}
    </>
  );
}
