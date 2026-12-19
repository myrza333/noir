import Image from "next/image";
import Button from "@/components/ui/Button";
import SectionLabel from "@/components/ui/SectionLabel";
import BookingButton from "@/components/booking/BookingButton";
import { ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { contacts } from "@/data/site";
import styles from "./Hero.module.scss";

export default function Hero() {
  return (
    <section id="home" className={styles.hero}>
      <div className={styles.media}>
        <Image src="/images/hero.jpg" alt="Барбер за работой" fill priority sizes="(min-width: 1024px) 58vw, 100vw" />
      </div>

      <div className={styles.inner}>
        <div className={styles.content}>
          <SectionLabel>Барбершоп · {contacts.city}</SectionLabel>
          <h1 className={styles.title}>
            NOIR<span className={styles.dot}>.</span>
          </h1>
          <p className={styles.tagline}>Стиль с характером.</p>
          <p className={styles.lead}>
            Мужские стрижки и уход за бородой в самом сердце Бишкека.
          </p>
          <div className={styles.actions}>
            <BookingButton icon={<ArrowUpRight />} iconBadge>
              Записаться на стрижку
            </BookingButton>
            <Button href="#services" variant="ghost" icon={<ArrowRight />}>
              Наши услуги
            </Button>
          </div>
        </div>
      </div>

      <span className={styles.badge}>01 / NOIR STUDIO</span>
    </section>
  );
}
