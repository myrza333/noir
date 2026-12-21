"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Search } from "@/components/ui/Icons";
import { ADMIN_POLL_MS, adminKeys, usePatchRequest, useStats } from "@/hooks/useAdmin";
import { useCompact } from "@/hooks/useCompact";
import { apiError } from "@/lib/apiError";
import { getRequests, type AdminRequest, type RequestStatus } from "@/services/admin.api";
import RequestRow from "./RequestRow";
import RequestsList from "./RequestsList";
import f from "./forms.module.scss";
import styles from "./Requests.module.scss";

type Filter = "all" | RequestStatus;

const statusTabs: { id: RequestStatus; label: string }[] = [
  { id: "pending", label: "Ждут звонка" },
  { id: "booked", label: "Записаны" },
  { id: "cancelled", label: "Отменены" },
];

const tabs: { id: Filter; label: string }[] = [{ id: "all", label: "Все" }, ...statusTabs];

export default function RequestsBoard() {
  const qc = useQueryClient();
  const compact = useCompact();
  const [chosenFilter, setFilter] = useState<Filter | null>(null);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [newIds] = useState(() => new Set<number>());
  const [actionError, setActionError] = useState<string | null>(null);

  const filter: Filter = chosenFilter ?? (compact && !q ? "pending" : "all");

  useEffect(() => {
    const timer = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: stats } = useStats();
  const requests = useQuery({
    queryKey: [...adminKeys.requests, filter, q],
    queryFn: async (): Promise<AdminRequest[]> => {
      const list = await getRequests({ status: filter === "all" ? undefined : filter, q: q || undefined });
      for (const r of list) if (r.isNew) newIds.add(r.id);
      if (list.some((r) => r.isNew)) qc.invalidateQueries({ queryKey: adminKeys.stats });
      return list.map((r) => ({ ...r, isNew: newIds.has(r.id) }));
    },
    refetchInterval: ADMIN_POLL_MS,
    staleTime: 0,
    placeholderData: (prev) => prev,
  });

  const patch = usePatchRequest();
  const statusSaving = patch.isPending && patch.variables?.status !== undefined;

  const update = (id: number, body: { status?: RequestStatus; note?: string }) => {
    setActionError(null);
    patch.mutateAsync({ id, ...body }).catch((err) => setActionError(apiError(err).message));
  };

  const counts: Record<Filter, number> = {
    pending: stats?.pending ?? 0,
    booked: stats?.booked ?? 0,
    cancelled: stats?.cancelled ?? 0,
    all: stats ? stats.pending + stats.booked + stats.cancelled : 0,
  };

  const list = requests.data ?? [];
  const newCount = list.filter((r) => r.isNew).length;

  return (
    <>
      <div className={styles.stats}>
        <div className={`${styles.stat} ${styles.statAccent}`}>
          <strong>{newCount}</strong>
          <span>Новые с прошлого визита</span>
        </div>
        {statusTabs.map((t) => (
          <div key={t.id} className={styles.stat}>
            <strong>{counts[t.id]}</strong>
            <span>{t.label}</span>
          </div>
        ))}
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
            <RequestRow key={r.id} request={r} busy={statusSaving} onUpdate={(body) => update(r.id, body)} />
          ))}
      </div>
    </>
  );
}
