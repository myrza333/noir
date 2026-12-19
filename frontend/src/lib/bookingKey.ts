// Ключ отмены заявки хранится только в этом браузере.
// С ним клиент может посмотреть и отменить свою заявку без аккаунта.
const KEY = "noir.bookingKey";

export const getBookingKey = () => (typeof window === "undefined" ? null : localStorage.getItem(KEY));
export const setBookingKey = (token: string) => localStorage.setItem(KEY, token);
export const clearBookingKey = () => localStorage.removeItem(KEY);
