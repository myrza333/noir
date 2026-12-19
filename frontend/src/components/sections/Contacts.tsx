import Button from "@/components/ui/Button";
import SectionLabel from "@/components/ui/SectionLabel";
import BookingButton from "@/components/booking/BookingButton";
import { ArrowUpRight, Clock, Instagram, Mail, MapPin, Message, Phone } from "@/components/ui/Icons";
import { contacts } from "@/data/site";
import section from "./Section.module.scss";
import styles from "./Contacts.module.scss";

const items = [
  { icon: <Phone />, label: "Телефон", value: contacts.phone, href: contacts.phoneHref },
  { icon: <Message />, label: "WhatsApp", value: contacts.whatsapp, href: contacts.whatsappHref },
  { icon: <Instagram />, label: "Instagram", value: contacts.instagram, href: contacts.instagramHref },
  { icon: <Mail />, label: "Почта", value: contacts.email, href: `mailto:${contacts.email}` },
  { icon: <Clock />, label: "Режим работы", value: contacts.hours },
  { icon: <MapPin />, label: "Адрес", value: contacts.address },
];

export default function Contacts() {
  return (
    <section id="contacts" className={section.section}>
      <div className={section.head}>
        <div>
          <SectionLabel>03 / Контакты</SectionLabel>
          <h2 className={section.title}>Ждём вас в NOIR</h2>
        </div>
      </div>

      <div className={styles.grid}>
        <div className={styles.list}>
          {items.map((item) => {
            const inner = (
              <>
                <span className={styles.icon}>{item.icon}</span>
                <span>
                  <span className={styles.label}>{item.label}</span>
                  <span className={styles.value}>
                    {item.value}
                  </span>
                </span>
              </>
            );
            return item.href ? (
              <a
                key={item.label}
                href={item.href}
                className={styles.card}
                {...(item.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {inner}
              </a>
            ) : (
              <div key={item.label} className={styles.card}>
                {inner}
              </div>
            );
          })}
        </div>

        <div className={styles.map}>
          <span className={styles.pin}>
            <MapPin />
          </span>
          <h3 className={styles.mapTitle}>{contacts.address}</h3>
          <p className={styles.mapText}>Центр города, рядом с парковкой.</p>
          <div className={styles.mapActions}>
            <BookingButton icon={<ArrowUpRight />} iconBadge>
              Записаться
            </BookingButton>
            <Button
              href={`https://2gis.kg/bishkek/search/${encodeURIComponent(contacts.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              variant="ghost"
              icon={<ArrowUpRight />}
            >
              Открыть в 2ГИС
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
