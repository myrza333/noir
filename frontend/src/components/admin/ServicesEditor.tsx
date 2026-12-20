"use client";

import Image from "next/image";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { Check, Trash } from "@/components/ui/Icons";
import { useAdminServices, useDeleteService, usePatchService } from "@/hooks/useAdmin";
import { useCompact } from "@/hooks/useCompact";
import { apiError } from "@/lib/apiError";
import type { AdminService, ServiceInput } from "@/services/admin.api";
import ServicesList from "./ServicesList";
import f from "./forms.module.scss";
import styles from "./Services.module.scss";

// Черновики правок: id услуги → изменённые поля (строки — как их ввёл барбер).
type Draft = Partial<Record<keyof ServiceInput, string>>;


export default function ServicesEditor() {
  const { data: services, isPending, isError } = useAdminServices();
  const compact = useCompact();
  const patch = usePatchService();
  const remove = useDeleteService();

  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);

  const changedIds = Object.keys(drafts).map(Number);
  const hasChanges = changedIds.length > 0;

  const setField = (s: AdminService, field: keyof ServiceInput, value: string) => {
    setMessage(null);
    setDrafts((prev) => {
      const draft: Draft = { ...prev[s.id], [field]: value };
      // Если значение вернули к сохранённому — это уже не изменение.
      if (String(s[field]) === value) delete draft[field];
      const next = { ...prev };
      if (Object.keys(draft).length) next[s.id] = draft;
      else delete next[s.id];
      return next;
    });
  };

  const valueOf = (s: AdminService, field: keyof ServiceInput) => drafts[s.id]?.[field] ?? String(s[field]);

  const save = async () => {
    if (!services) return;
    setSaving(true);
    setMessage(null);
    const failed: Record<number, Draft> = {};
    let firstError: string | null = null;

    for (const id of changedIds) {
      const draft = drafts[id]!;
      const body: Partial<ServiceInput> = {};
      if (draft.title !== undefined) body.title = draft.title;
      if (draft.price !== undefined) body.price = Number(draft.price);
      if (draft.durationMin !== undefined) body.durationMin = Number(draft.durationMin);
      try {
        await patch.mutateAsync({ id, ...body });
      } catch (err) {
        failed[id] = draft;
        if (!firstError) {
          const info = apiError(err);
          const title = services.find((s) => s.id === id)?.title ?? "";
          const text = Object.values(info.errors ?? {})[0];
          firstError = `«${title}»: ${text ?? info.message}`;
        }
      }
    }

    setDrafts(failed);
    setSaving(false);
    setMessage(firstError ? { error: true, text: firstError } : { error: false, text: "Сохранено" });
  };

  const toggleVisible = (s: AdminService) => {
    setMessage(null);
    patch.mutate(
      { id: s.id, isVisible: !s.isVisible },
      { onError: (err) => setMessage({ error: true, text: apiError(err).message }) },
    );
  };

  const handleDelete = (s: AdminService) => {
    if (!window.confirm(`Удалить услугу «${s.title}»? Она пропадёт с сайта. Старые заявки на неё сохранятся.`)) return;
    remove.mutate(s.id, {
      onSuccess: () =>
        setDrafts((prev) => {
          const next = { ...prev };
          delete next[s.id];
          return next;
        }),
      onError: (err) => setMessage({ error: true, text: apiError(err).message }),
    });
  };

  if (isPending) return <div className={styles.empty}>Загрузка…</div>;
  if (isError) return <div className={styles.empty}>Не удалось загрузить услуги. Обновите страницу.</div>;
  if (services.length === 0) return <div className={styles.empty}>Услуг пока нет. Добавьте первую.</div>;
  if (compact) return <ServicesList services={services} />;

  return (
    <>
      <div className={styles.list}>
        {services.map((s) => (
          <div key={s.id} className={`${styles.row} ${s.isVisible ? "" : styles.hidden}`}>
            <div className={styles.thumb}>
              <Image src={s.image} alt="" fill sizes="88px" />
            </div>

            <div className={styles.fields}>
              <label className={f.field}>
                <span>Название</span>
                <input
                  className={f.input}
                  value={valueOf(s, "title")}
                  maxLength={60}
                  onChange={(e) => setField(s, "title", e.target.value)}
                />
              </label>
              <label className={f.field}>
                <span>Цена</span>
                <span className={styles.suffix}>
                  <input
                    className={f.input}
                    type="number"
                    min={0}
                    step={50}
                    value={valueOf(s, "price")}
                    onChange={(e) => setField(s, "price", e.target.value)}
                  />
                  <em>сом</em>
                </span>
              </label>
              <label className={f.field}>
                <span>Длительность</span>
                <span className={styles.suffix}>
                  <input
                    className={f.input}
                    type="number"
                    min={5}
                    step={5}
                    value={valueOf(s, "durationMin")}
                    onChange={(e) => setField(s, "durationMin", e.target.value)}
                  />
                  <em>мин</em>
                </span>
              </label>
            </div>

            <div className={styles.side}>
              <label className={styles.switch}>
                <input type="checkbox" checked={s.isVisible} onChange={() => toggleVisible(s)} />
                <i />
                На сайте
              </label>
              <button
                type="button"
                className={styles.iconBtn}
                aria-label={`Удалить «${s.title}»`}
                onClick={() => handleDelete(s)}
              >
                <Trash />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.saveBar}>
        <span className={message?.error ? styles.saveError : undefined} role={message?.error ? "alert" : undefined}>
          {message?.text ??
            (hasChanges ? "Есть несохранённые изменения" : "Изменения появятся на сайте после сохранения")}
        </span>
        <Button size="sm" icon={<Check />} disabled={!hasChanges || saving} onClick={save}>
          {saving ? "Сохраняем…" : "Сохранить"}
        </Button>
      </div>
    </>
  );
}
