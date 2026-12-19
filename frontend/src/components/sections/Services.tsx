"use client";

import Button from "@/components/ui/Button";
import SectionLabel from "@/components/ui/SectionLabel";
import { ArrowRight } from "@/components/ui/Icons";
import { useServices } from "@/hooks/useServices";
import ServiceCard from "./ServiceCard";
import section from "./Section.module.scss";
import styles from "./Services.module.scss";

export default function Services() {
  const { data: services, isPending, isError } = useServices();

  return (
    <section id="services" className={section.section}>
      <div className={section.head}>
        <div>
          <SectionLabel>01 / Прайс-лист</SectionLabel>
          <h2 className={section.title}>Наши услуги</h2>
        </div>
        <Button href="#services" variant="link" icon={<ArrowRight />}>
          Смотреть прайс
        </Button>
      </div>

      {isError ? (
        <p className={styles.loadError}>Не удалось загрузить услуги. Обновите страницу.</p>
      ) : (
        <div className={styles.grid} aria-busy={isPending}>
          {isPending
            ? [0, 1, 2].map((i) => <div key={i} className={styles.skeleton} aria-hidden />)
            : services.map((s, i) => <ServiceCard key={s.id} service={s} index={i} />)}
        </div>
      )}
    </section>
  );
}
