import { isAxiosError } from "axios";

export type ApiErrorInfo = {
  status?: number;
  message: string;
  errors?: Record<string, string>;
};

/** Достаёт из ошибки axios понятный текст и ошибки по полям, которые вернул бэкенд. */
export function apiError(err: unknown): ApiErrorInfo {
  if (isAxiosError(err)) {
    if (!err.response) return { message: "Нет связи с сервером. Попробуйте ещё раз." };
    const data = err.response.data as { message?: string; errors?: Record<string, string> } | undefined;
    return {
      status: err.response.status,
      message: data?.message ?? "Что-то пошло не так. Попробуйте ещё раз.",
      errors: data?.errors,
    };
  }
  return { message: "Что-то пошло не так. Попробуйте ещё раз." };
}
