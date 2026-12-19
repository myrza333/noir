const time = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" });
const day = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" });

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** «Сегодня, 14:32» / «Вчера, 19:20» / «12 дек., 11:02» */
export function formatRequestDate(iso: string, now = new Date()) {
  const date = new Date(iso);
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  const label = diffDays === 0 ? "Сегодня" : diffDays === 1 ? "Вчера" : day.format(date);
  return `${label}, ${time.format(date)}`;
}
