const KEY = "noir.bookingKey";

export const getBookingKey = () => (typeof window === "undefined" ? null : localStorage.getItem(KEY));
export const setBookingKey = (token: string) => localStorage.setItem(KEY, token);
export const clearBookingKey = () => localStorage.removeItem(KEY);
