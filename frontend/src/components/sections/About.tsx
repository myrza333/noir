import Image from "next/image";
import SectionLabel from "@/components/ui/SectionLabel";
import section from "./Section.module.scss";
import styles from "./About.module.scss";

const stats = [
  { value: "5+", label: "лет работы" },
  { value: "7/7", label: "без выходных" },
  { value: "10K+", label: "довольных клиентов" },
];

export default function About() {
  return (
    <section id="about" className={section.section}>
      <div className={styles.grid}>
        <div className={styles.media}>
          <div className={styles.main}>
            <Image src="/images/about.jpg" alt="Интерьер барбершопа" fill sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
          <div className={styles.small}>
            <Image
              src="/images/about-tools.jpg"
              alt="Инструменты барбера"
              fill
              sizes="(min-width: 1024px) 22vw, 44vw"
            />
          </div>
        </div>

        <div>
          <SectionLabel>02 / О нас</SectionLabel>
          <h2 className={section.title}>Место, где стиль — это ритуал</h2>
          <p className={styles.text}>
            NOIR — барбершоп для тех, кто ценит точность, спокойную атмосферу и внимание к деталям. Мы не торопимся:
            каждая стрижка начинается с разговора о том, что подойдёт именно вам.
          </p>
          <p className={styles.text}>
            Работаем на профессиональных инструментах и косметике, следим за трендами, но уважаем классику. Заходите на
            стрижку — оставайтесь ради атмосферы.
          </p>

          <div className={styles.stats}>
            {stats.map((s) => (
              <div key={s.label} className={styles.stat}>
                <span className={styles.statValue}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
