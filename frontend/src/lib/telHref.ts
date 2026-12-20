/** «+996 (700) 12-34-56» → «tel:+996700123456» */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
