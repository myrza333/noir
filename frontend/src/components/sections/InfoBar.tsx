import { Clock, MapPin, Phone } from "@/components/ui/Icons";
import { contacts } from "@/data/site";
import styles from "./InfoBar.module.scss";

export default function InfoBar() {
  return (
    <div className={styles.wrap}>
      <div className={styles.bar}>
        <a href="#contacts" className={styles.item}>
          <span className={styles.icon}>
            <MapPin />
          </span>
          <span>
            <span className={styles.label}>Адрес</span>
            <span className={styles.value}>
              {contacts.city}, {contacts.addressShort}
            </span>
          </span>
        </a>
        <div className={styles.item}>
          <span className={styles.icon}>
            <Clock />
          </span>
          <span>
            <span className={styles.label}>Режим работы</span>
            <span className={styles.value}>{contacts.hours}</span>
          </span>
        </div>
        <a href={contacts.phoneHref} className={styles.item}>
          <span className={styles.icon}>
            <Phone />
          </span>
          <span>
            <span className={styles.label}>Телефон</span>
            <span className={styles.value}>{contacts.phone}</span>
          </span>
        </a>
      </div>
    </div>
  );
}
