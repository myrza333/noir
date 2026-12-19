import { statusLabels, type RequestStatus } from "@/services/admin.api";
import styles from "./StatusBadge.module.scss";

export default function StatusBadge({ status, byClient }: { status: RequestStatus; byClient?: boolean }) {
  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      {status === "cancelled" && byClient ? "Отменена клиентом" : statusLabels[status]}
    </span>
  );
}
