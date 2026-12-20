"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { useCreateService, useDeleteService, usePatchService } from "@/hooks/useAdmin";
import { apiError } from "@/lib/apiError";
import type { AdminService } from "@/services/admin.api";
import Sheet from "./Sheet";
import f from "./forms.module.scss";
import s from "./Services.module.scss";
import styles from "./Sheet.module.scss";

/** Правка услуги на телефоне; без service — добавление новой. */
export default function ServiceSheet({ service, onClose }: { service?: AdminService; onClose: () => void }) {
  const create = useCreateService();
  const patch = usePatchService();
  const remove = useDeleteService();
  const busy = create.isPending || patch.isPending || remove.isPending;

  const [initial] = useState({
    title: service?.title ?? "",
    price: service ? String(service.price) : "",
    durationMin: service ? String(service.durationMin) : "",
    isVisible: service?.isVisible ?? true,
  });
  const [form, setForm] = useState(initial);
  // Если новая услуга создалась, а показать её на сайте не вышло, повтор не создаст вторую.
  const [id, setId] = useState(service?.id);
  const [error, setError] = useState<string | null>(null);

  const dirty = (Object.keys(initial) as (keyof typeof initial)[]).some((key) => form[key] !== initial[key]);
  const set = (change: Partial<typeof form>) => {
    setError(null);
    setForm((prev) => ({ ...prev, ...change }));
  };

  const fail = (err: unknown) => {
    const info = apiError(err);
    setError(Object.values(info.errors ?? {})[0] ?? info.message);
  };

  const save = async () => {
    if (busy) return;
    if (!form.title.trim()) return setError("Введите название");
    if (!form.price.trim()) return setError("Укажите цену");
    if (!form.durationMin.trim()) return setError("Укажите длительность");
    if (id && !dirty) return onClose();

    const body = { title: form.title, price: Number(form.price), durationMin: Number(form.durationMin) };
    try {
      let target = id;
      if (!target) {
        target = (await create.mutateAsync(body)).id; // сервер создаёт услугу скрытой
        setId(target);
      }
      await patch.mutateAsync({ id: target, ...body, isVisible: form.isVisible });
      onClose();
    } catch (err) {
      fail(err);
    }
  };

  const handleClose = () => {
    if (dirty && !window.confirm("Закрыть без сохранения?")) return;
    onClose();
  };

  const handleDelete = () => {
    if (!service) return;
    if (!window.confirm(`Удалить услугу «${service.title}»? Она пропадёт с сайта. Старые заявки на неё сохранятся.`)) return;
    remove.mutate(service.id, { onSuccess: onClose, onError: fail });
  };

  return (
    <Sheet title={service ? "Услуга" : "Новая услуга"} onClose={handleClose}>
      <form
        className={styles.form}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <label className={f.field}>
          <span>Название</span>
          <input
            className={f.input}
            value={form.title}
            maxLength={60}
            onChange={(e) => set({ title: e.target.value })}
          />
        </label>

        <div className={styles.pair}>
          <label className={f.field}>
            <span>Цена</span>
            <span className={s.suffix}>
              <input
                className={f.input}
                type="number"
                inputMode="numeric"
                min={0}
                value={form.price}
                onChange={(e) => set({ price: e.target.value })}
              />
              <em>сом</em>
            </span>
          </label>
          <label className={f.field}>
            <span>Длительность</span>
            <span className={s.suffix}>
              <input
                className={f.input}
                type="number"
                inputMode="numeric"
                min={5}
                value={form.durationMin}
                onChange={(e) => set({ durationMin: e.target.value })}
              />
              <em>мин</em>
            </span>
          </label>
        </div>

        <label className={`${s.switch} ${styles.visible}`}>
          <span>
            Показывать на сайте
            <small>{form.isVisible ? "Клиенты видят услугу" : "Услуга скрыта от клиентов"}</small>
          </span>
          <input type="checkbox" checked={form.isVisible} onChange={(e) => set({ isVisible: e.target.checked })} />
          <i />
        </label>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <Button type="submit" disabled={busy}>
          {busy ? "Сохраняем…" : service ? "Сохранить" : "Добавить"}
        </Button>
      </form>

      {service && (
        <button type="button" className={styles.delete} disabled={busy} onClick={handleDelete}>
          Удалить услугу
        </button>
      )}
    </Sheet>
  );
}
