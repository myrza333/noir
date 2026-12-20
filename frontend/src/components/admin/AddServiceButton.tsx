"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { Plus } from "@/components/ui/Icons";
import { useCreateService } from "@/hooks/useAdmin";
import { useCompact } from "@/hooks/useCompact";
import { apiError } from "@/lib/apiError";
import ServiceSheet from "./ServiceSheet";

/**
 * На компьютере создаёт скрытую услугу-заготовку: барбер заполняет её и включает «На сайте».
 * На телефоне открывает окно, где услугу сразу заполняют целиком.
 */
export default function AddServiceButton() {
  const create = useCreateService();
  const compact = useCompact();
  const [open, setOpen] = useState(false);

  if (compact)
    return (
      <>
        <Button variant="ghost" size="sm" icon={<Plus />} onClick={() => setOpen(true)}>
          Добавить
        </Button>
        {open && <ServiceSheet onClose={() => setOpen(false)} />}
      </>
    );

  return (
    <Button
      variant="ghost"
      size="sm"
      icon={<Plus />}
      disabled={create.isPending}
      onClick={() =>
        create.mutate(
          { title: "Новая услуга", price: 0, durationMin: 30 },
          { onError: (err) => window.alert(apiError(err).message) },
        )
      }
    >
      Добавить услугу
    </Button>
  );
}
