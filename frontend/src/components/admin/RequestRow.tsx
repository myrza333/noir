import { formatRequestDate } from "@/lib/formatDate";
import { telHref } from "@/lib/telHref";
import type { AdminRequest, RequestStatus } from "@/services/admin.api";
import StatusBadge from "./StatusBadge";
import f from "./forms.module.scss";
import styles from "./Requests.module.scss";

type Props = {
  request: AdminRequest;
  busy: boolean;
  onUpdate: (body: { status?: RequestStatus; note?: string }) => void;
};

export default function RequestRow({ request: r, busy, onUpdate }: Props) {
  return (
    <article className={`${styles.row} ${r.isNew ? styles.isNew : ""}`}>
      <div className={styles.client}>
        <strong>
          {r.name}
          {r.isNew && <span className={styles.newMark}>Новая</span>}
        </strong>
        <a href={telHref(r.phone)}>{r.phone}</a>
      </div>

      <div className={styles.service}>
        {r.serviceTitle}
        <span>{formatRequestDate(r.createdAt)}</span>
      </div>

      <input
        key={r.note}
        className={`${f.input} ${styles.noteInput}`}
        defaultValue={r.note}
        maxLength={200}
        placeholder="Время визита, например «пт, 15:00»"
        aria-label={`Заметка к заявке ${r.name}`}
        onBlur={(e) => {
          const note = e.currentTarget.value.trim();
          if (note !== r.note) onUpdate({ note });
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />

      <div className={styles.side}>
        <StatusBadge status={r.status} byClient={r.cancelledByClient} />
        {r.status === "pending" && (
          <button
            type="button"
            className={`${styles.action} ${styles.actionPrimary}`}
            disabled={busy}
            onClick={() => onUpdate({ status: "booked" })}
          >
            Записать
          </button>
        )}
        {r.status !== "cancelled" && (
          <button
            type="button"
            className={styles.action}
            disabled={busy}
            onClick={() => onUpdate({ status: "cancelled" })}
          >
            Отменить
          </button>
        )}
      </div>
    </article>
  );
}
