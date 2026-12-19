"use client";

import Button from "@/components/ui/Button";
import { Plus } from "@/components/ui/Icons";
import { useCreateService } from "@/hooks/useAdmin";
import { apiError } from "@/lib/apiError";

/** Создаёт скрытую услугу-заготовку: барбер заполняет её и включает «На сайте». */
export default function AddServiceButton() {
  const create = useCreateService();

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
