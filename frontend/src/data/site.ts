export const contacts = {
  city: "Бишкек",
  address: "г. Бишкек, ул. Примерная, 1",
  addressShort: "ул. Примерная, 1",
  hours: "Ежедневно · 10:00–22:00",
  phone: "+996 (000) 00-00-00",
  phoneHref: "tel:+996000000000",
  whatsapp: "+996 (000) 00-00-01",
  whatsappHref: "https://wa.me/996000000001",
  email: "hello@example.com",
  instagram: "@noir.example",
  instagramHref: "https://instagram.com/",
};

export const navLinks = [
  { href: "#home", label: "Главная" },
  { href: "#services", label: "Услуги" },
  { href: "#about", label: "О нас" },
  { href: "#contacts", label: "Контакты" },
];

export const formatPrice = (value: number) => `${value.toLocaleString("ru-RU")} сом`;
