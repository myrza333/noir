"use client";

import Image from "next/image";
import Button from "@/components/ui/Button";
import { ArrowUpRight, Check } from "@/components/ui/Icons";
import { useBooking } from "@/components/booking/BookingContext";
import { formatPrice } from "@/data/site";
import type { PublicService } from "@/services/public.api";
import styles from "./Services.module.scss";

export default function ServiceCard({ service: s, index }: { service: PublicService; index: number }) {
  const { open, request } = useBooking();
  const booked = request?.serviceId === s.id;

  return (
    <article className={`${styles.card} ${booked ? styles.booked : ""}`}>
      <div className={styles.media}>
        <Image src={s.image} alt={s.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" />
        <span className={styles.num}>{String(index + 1).padStart(2, "0")}</span>
        {booked && (
          <span className={styles.bookedBadge}>
            <Check />
            Вы записаны
          </span>
        )}
      </div>
      <div className={styles.body}>
        <div className={styles.row}>
          <h3 className={styles.name}>{s.title}</h3>
          <span className={styles.price}>{formatPrice(s.price)}</span>
        </div>
        <div className={styles.meta}>
          <span>≈ {s.durationMin} мин</span>
        </div>
        <div className={styles.action}>
          <Button
            variant={booked ? "primary" : "ghost"}
            size="sm"
            icon={<ArrowUpRight />}
            onClick={() => open(s.id)}
          >
            {booked ? "Ваша заявка" : "Записаться"}
          </Button>
        </div>
      </div>
    </article>
  );
}
