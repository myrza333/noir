"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { useMyRequest } from "@/hooks/useMyRequest";
import type { PublicRequest } from "@/services/public.api";
import BookingModal from "./BookingModal";

type BookingContextValue = {
  open: (serviceId?: number) => void;
  close: () => void;
  /** Активная заявка клиента (ждёт звонка или записан) — восстанавливается по ключу после перезагрузки. */
  request: PublicRequest | null;
};

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [serviceId, setServiceId] = useState<number | undefined>();
  const { data: request = null } = useMyRequest();

  const open = useCallback((id?: number) => {
    setServiceId(id);
    setIsOpen(true);
  }, []);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <BookingContext.Provider value={{ open, close, request }}>
      {children}
      <BookingModal open={isOpen} serviceId={serviceId} request={request} onClose={close} />
    </BookingContext.Provider>
  );
}

export const useBooking = () => {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used inside BookingProvider");
  return ctx;
};
