"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Search } from "@/components/ui/Icons";
import { ADMIN_POLL_MS, adminKeys, usePatchRequest, useStats } from "@/hooks/useAdmin";
import { useCompact } from "@/hooks/useCompact";
import { apiError } from "@/lib/apiError";
import { formatRequestDate } from "@/lib/formatDate";
import { telHref } from "@/lib/telHref";
import { getRequests, type AdminRequest, type RequestStatus } from "@/services/admin.api";
import RequestsList from "./RequestsList";
import StatusBadge from "./StatusBadge";
import f from "./forms.module.scss";
import styles from "./Requests.module.scss";

type Filter = "all" | RequestStatus;

const tabs: { id: Filter; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "pending", label: "Ждут звонка" },
  { id: "booked", label: "Записаны" },
  { id: "cancelled", label: "Отменены" },
];

export default function RequestsBoard() {
  const qc = useQueryClient();
  const compact = useCompact();
  const [chosen, setFilter] = useState<Filter | null>(null);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");

  // На телефоне сразу показываем тех, кому пора звонить; поиск идёт по всем заявкам.
  const filter: Filter = chosen ?? (compact && !q ? "pending" : "all");

  // Поиск уходит на сервер через 300 мс после последнего нажатия, а не на каждую букву.
  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  // Сервер помечает заявки просмотренными в момент первой выдачи. Чтобы подсветка «Новая»
  // не пропала при следующем автообновлении, запоминаем такие id до ухода со страницы.
  const [newIds] = useState(() => new Set<number>());

  const { data: stats } = useStats();
  const requests = useQuery({
    queryKey: [...adminKeys.requests, filter, q],
    queryFn: async (): Promise<AdminRequest[]> => {
      const list = await getRequests({ status: filter === "all" ? undefined : filter, q: q || undefined });
      for (const r of list) if (r.isNew) newIds.add(r.id);
      // Список только что пометил заявки просмотренными — обновим счётчики.
      if (list.some((r) => r.isNew)) qc.invalidateQueries({ queryKey: adminKeys.stats });
      return list.map((r) => ({ ...r, isNew: newIds.has(r.id) }));
    },
    refetchInterval: ADMIN_POLL_MS,
    staleTime: 0,
    placeholderData: (prev) => prev,
  });

  const patch = usePatchRequest();
  // Сохранение заметки кнопки не блокирует: иначе нажатие «Записать» сразу после ввода времени терялось.
  const statusPending = patch.isPending && patch.variables?.status !== undefined;
  const [actionError, setActionError] = useState<string | null>(null);
  const update = (id: number, body: { status?: RequestStatus; note?: string }) => {
    setActionError(null);
    // mutateAsync: ошибка каждого запроса не потеряется, даже если следом ушёл ещё один
    patch.mutateAsync({ id, ...body }).catch((err) => setActionError(apiError(err).message));
  };

  const counts: Record<Filter, number> = {
    all: stats ? stats.pending + stats.booked + stats.cancelled : 0,
    pending: stats?.pending ?? 0,
    booked: stats?.booked ?? 0,
    cancelled: stats?.cancelled ?? 0,
  };

  const list = requests.data ?? [];

  return (
    <>
      <div className={styles.stats}>
        <div className={`${styles.stat} ${styles.statAccent}`}>
          <strong>{list.filter((r) => r.isNew).length}</strong>
          <span>Новые с прошлого визита</span>
        </div>
        <div className={styles.stat}>
          <strong>{counts.pending}</strong>
          <span>Ждут звонка</span>
        </div>
        <div className={styles.stat}>
          <strong>{counts.booked}</strong>
          <span>Записаны</span>
        </div>
        <div className={styles.stat}>
          <strong>{counts.cancelled}</strong>
          <span>Отменены</span>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.tabs} role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={filter === t.id}
              className={`${styles.tab} ${filter === t.id ? styles.tabActive : ""}`}
              onClick={() => setFilter(t.id)}
            >
              {t.label}
              <span>{counts[t.id]}</span>
            </button>
          ))}
        </div>
        <label className={`${f.inputWrap} ${styles.search}`}>
          <Search />
          <input
            className={f.input}
            placeholder="Имя или телефон"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Поиск по заявкам"
          />
        </label>
      </div>

      {actionError && (
        <p className={styles.error} role="alert">
          {actionError}
        </p>
      )}

      <div className={styles.list}>
        {requests.isPending && <div className={styles.empty}>Загрузка…</div>}
        {requests.isError && <div className={styles.empty}>Не удалось загрузить заявки. Обновите страницу.</div>}
        {requests.isSuccess && list.length === 0 && (
          <div className={styles.empty}>{q || filter !== "all" ? "Заявок не найдено" : "Заявок пока нет"}</div>
        )}

        {compact && list.length > 0 && <RequestsList key={`${filter}-${q}`} requests={list} />}

        {!compact &&
          list.map((r) => (
          <article key={r.id} className={`${styles.row} ${r.isNew ? styles.isNew : ""}`}>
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
              // key с заметкой: если заметку поменяли в другой вкладке, поле обновится
              key={`${r.id}-${r.note}`}
              className={`${f.input} ${styles.noteInput}`}
              defaultValue={r.note}
              maxLength={200}
              placeholder="Время визита, например «пт, 15:00»"
              aria-label={`Заметка к заявке ${r.name}`}
              onBlur={(e) => {
                const note = e.currentTarget.value.trim();
                if (note !== r.note) update(r.id, { note });
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
            />

            <div className={styles.side}>
              <StatusBadge status={r.status} byClient={r.cancelledByClient} />
              {r.status === "pending" && (
                <>
                  <button
                    className={`${styles.action} ${styles.actionPrimary}`}
                    disabled={statusPending}
                    onClick={() => update(r.id, { status: "booked" })}
                  >
                    Записать
                  </button>
                  <button
                    className={styles.action}
                    disabled={statusPending}
                    onClick={() => update(r.id, { status: "cancelled" })}
                  >
                    Отменить
                  </button>
                </>
              )}
              {r.status === "booked" && (
                <button
                  className={styles.action}
                  disabled={statusPending}
                  onClick={() => update(r.id, { status: "cancelled" })}
                >
                  Отменить
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
