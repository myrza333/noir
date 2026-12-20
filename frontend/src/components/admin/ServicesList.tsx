"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronRight } from "@/components/ui/Icons";
import { formatPrice } from "@/data/site";
import type { AdminService } from "@/services/admin.api";
import ServiceSheet from "./ServiceSheet";
import styles from "./CompactList.module.scss";

/** Услуги на телефоне: короткие строки, правка — в окне. */
export default function ServicesList({ services }: { services: AdminService[] }) {
  const [opened, setOpened] = useState<AdminService | null>(null);

  return (
    <>
      <ul className={styles.list}>
        {services.map((s) => (
          <li key={s.id} className={styles.item}>
            <button type="button" className={styles.open} aria-haspopup="dialog" onClick={() => setOpened(s)}>
              <span className={`${styles.thumb} ${s.isVisible ? "" : styles.off}`}>
                <Image src={s.image} alt="" fill sizes="42px" />
              </span>
              <span className={`${styles.text} ${s.isVisible ? "" : styles.off}`}>
                <strong>{s.title}</strong>
                <small>
                  {formatPrice(s.price)} · {s.durationMin} мин{s.isVisible ? "" : " · скрыта"}
                </small>
              </span>
              <ChevronRight />
            </button>
          </li>
        ))}
      </ul>
      {opened && <ServiceSheet key={opened.id} service={opened} onClose={() => setOpened(null)} />}
    </>
  );
}
