"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import { ArrowUpRight, Check, Close } from "@/components/ui/Icons";
import { contacts, formatPrice } from "@/data/site";
import { useServices } from "@/hooks/useServices";
import { MY_REQUEST_KEY } from "@/hooks/useMyRequest";
import { apiError } from "@/lib/apiError";
import { clearBookingKey, getBookingKey, setBookingKey } from "@/lib/bookingKey";
import { validateBooking, type BookingErrors } from "@/lib/validation";
import { cancelMyRequest, createRequest, type PublicRequest } from "@/services/public.api";
import styles from "./BookingModal.module.scss";

type Props = {
  open: boolean;
  serviceId?: number;
  request: PublicRequest | null;
  onClose: () => void;
};

export default function BookingModal({ open, serviceId, request, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const queryClient = useQueryClient();
  const { data: services = [], isPending: servicesLoading } = useServices();

  const [justCancelled, setJustCancelled] = useState(false);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      // Открыли с карточки — в списке всегда услуга этой карточки, даже если раньше выбирали другую.
      const select = dialog.querySelector<HTMLSelectElement>("[name=service]");
      if (select && serviceId) select.value = String(serviceId);
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open, serviceId]);

  const setMyRequest = (value: PublicRequest | null) => queryClient.setQueryData(MY_REQUEST_KEY, value);

  const create = useMutation({
    mutationFn: createRequest,
    onSuccess: ({ request: created, cancelToken }) => {
      setBookingKey(cancelToken);
      setMyRequest(created);
      setFormError(null);
    },
    onError: (err) => {
      const info = apiError(err);
      if (info.errors && (info.errors.name || info.errors.phone)) setErrors(info.errors);
      else setFormError(info.message);
    },
  });

  const cancel = useMutation({
    mutationFn: async () => {
      const token = getBookingKey();
      if (!token) return;
      try {
        await cancelMyRequest(token);
      } catch (err) {
        // 404 — заявки уже нет; для клиента результат тот же.
        if (apiError(err).status !== 404) throw err;
      }
    },
    onSuccess: () => {
      clearBookingKey();
      setMyRequest(null);
      setJustCancelled(true);
    },
    onError: (err) => setFormError(apiError(err).message),
  });

  const view = request ? "sent" : justCancelled ? "cancelled" : "form";
  const sentService = services.find((s) => s.id === request?.serviceId);

  const handleClose = () => {
    setJustCancelled(false);
    setErrors({});
    setFormError(null);
    onClose();
  };

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="booking-title"
      onClose={() => {
        // Событие может прийти с задержкой, когда окно уже открыли снова, — тогда его не трогаем.
        if (!ref.current?.open) handleClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className={styles.inner}>
        <div className={styles.top}>
          <div>
            <h2 id="booking-title" className={styles.title}>
              {view === "form" && "Запись в NOIR"}
              {view === "sent" && (request?.status === "booked" ? "Вы записаны" : "Заявка отправлена")}
              {view === "cancelled" && "Заявка отменена"}
            </h2>
            <p className={styles.subtitle}>
              {view === "form" && "Выберите услугу и оставьте контакты — мы перезвоним для подтверждения."}
              {view === "sent" &&
                (request?.status === "booked"
                  ? "Мы созвонились и договорились о времени. Ждём вас!"
                  : "Мы перезвоним в ближайшее время, чтобы договориться о времени.")}
              {view === "cancelled" && "Звонка не будет. Если передумаете — запишитесь снова."}
            </p>
          </div>
          <button className={styles.close} aria-label="Закрыть" onClick={handleClose}>
            <Close />
          </button>
        </div>

        {view === "form" && (
          <form
            key={`${serviceId ?? "default"}-${services.length}`}
            className={styles.form}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (create.isPending) return;
              const data = new FormData(e.currentTarget);
              const service = Number(data.get("service"));
              const name = String(data.get("name") ?? "").trim();
              const phone = String(data.get("phone") ?? "").trim();

              const found = validateBooking(service, name, phone);
              setErrors(found);
              setFormError(null);
              const firstInvalid = (["service", "name", "phone"] as const).find((field) => found[field]);
              if (firstInvalid) {
                e.currentTarget.querySelector<HTMLElement>(`[name=${firstInvalid}]`)?.focus();
                return;
              }
              create.mutate({ serviceId: service, name, phone });
            }}
          >
            <label className={styles.field}>
              <span>Услуга</span>
              <select
                className={styles.input}
                name="service"
                defaultValue={serviceId ?? ""}
                disabled={servicesLoading}
                required
                aria-invalid={!!errors.service}
                aria-describedby={errors.service ? "booking-service-error" : undefined}
                onChange={() => errors.service && setErrors((p) => ({ ...p, service: undefined }))}
              >
                <option value="" disabled>
                  {servicesLoading ? "Загрузка…" : "Выберите услугу"}
                </option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} · {formatPrice(s.price)}
                  </option>
                ))}
              </select>
              {errors.service && (
                <small id="booking-service-error" className={styles.error} role="alert">
                  {errors.service}
                </small>
              )}
            </label>

            <div className={styles.row}>
              <label className={styles.field}>
                <span>Имя</span>
                <input
                  className={styles.input}
                  name="name"
                  placeholder="Ваше имя"
                  autoComplete="name"
                  required
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "booking-name-error" : undefined}
                  onInput={() => errors.name && setErrors((p) => ({ ...p, name: undefined }))}
                />
                {errors.name && (
                  <small id="booking-name-error" className={styles.error} role="alert">
                    {errors.name}
                  </small>
                )}
              </label>
              <label className={styles.field}>
                <span>Телефон</span>
                <input
                  className={styles.input}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="+996 (___) __-__-__"
                  autoComplete="tel"
                  required
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "booking-phone-error" : undefined}
                  onInput={() => errors.phone && setErrors((p) => ({ ...p, phone: undefined }))}
                />
                {errors.phone && (
                  <small id="booking-phone-error" className={styles.error} role="alert">
                    {errors.phone}
                  </small>
                )}
              </label>
            </div>

            {formError && (
              <p className={styles.formError} role="alert">
                {formError}
              </p>
            )}

            <Button
              type="submit"
              className={styles.submit}
              icon={<ArrowUpRight />}
              iconBadge
              disabled={create.isPending || servicesLoading}
            >
              {create.isPending ? "Отправляем…" : "Записаться"}
            </Button>
          </form>
        )}

        {view === "sent" && request && (
          <div className={styles.result}>
            <span className={styles.resultIcon}>
              <Check />
            </span>
            <dl className={styles.summary}>
              <div>
                <dt>Услуга</dt>
                <dd>
                  {request.serviceTitle}
                  {sentService && ` · ${formatPrice(sentService.price)}`}
                </dd>
              </div>
              <div>
                <dt>Имя</dt>
                <dd>{request.name}</dd>
              </div>
              <div>
                <dt>Телефон</dt>
                <dd>{request.phone}</dd>
              </div>
            </dl>
            <p className={styles.hint}>Записались случайно? Отмените заявку.</p>
            {formError && (
              <p className={styles.formError} role="alert">
                {formError}
              </p>
            )}
            <div className={styles.resultActions}>
              <Button onClick={handleClose}>Понятно</Button>
              <Button variant="ghost" disabled={cancel.isPending} onClick={() => cancel.mutate()}>
                {cancel.isPending ? "Отменяем…" : "Отменить заявку"}
              </Button>
            </div>
          </div>
        )}

        {view === "cancelled" && (
          <div className={styles.result}>
            <p className={styles.hint}>
              Вопросы? Позвоните нам: <a href={contacts.phoneHref}>{contacts.phone}</a>
            </p>
            <div className={styles.resultActions}>
              <Button onClick={() => setJustCancelled(false)} icon={<ArrowUpRight />} iconBadge>
                Записаться снова
              </Button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
