"use client";

import type { ReactNode } from "react";
import Button from "@/components/ui/Button";
import { useBooking } from "./BookingContext";

type Props = {
  serviceId?: number;
  variant?: "primary" | "ghost" | "link";
  size?: "md" | "sm";
  icon?: ReactNode;
  iconBadge?: boolean;
  className?: string;
  children: ReactNode;
};

export default function BookingButton({ serviceId, ...props }: Props) {
  const { open } = useBooking();
  return <Button {...props} onClick={() => open(serviceId)} />;
}
