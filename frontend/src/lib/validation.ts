// Правила формы записи. Те же правила продублированы на сервере:
// проверка в браузере — для удобства, на сервере — для защиты.
export type BookingErrors = { service?: string; name?: string; phone?: string };

export const countLetters = (value: string) => (value.match(/\p{L}/gu) ?? []).length;
export const countDigits = (value: string) => value.replace(/\D/g, "").length;

export function validateBooking(serviceId: number, name: string, phone: string): BookingErrors {
  const errors: BookingErrors = {};

  if (!serviceId) errors.service = "Выберите услугу";

  if (!name.trim()) errors.name = "Введите имя";
  else if (countLetters(name) <= 2) errors.name = "Имя должно быть длиннее 2 букв";

  if (!phone.trim()) errors.phone = "Введите номер телефона";
  else if (countDigits(phone) < 7) errors.phone = "Номер должен содержать не меньше 7 цифр";

  return errors;
}
