import { useQuery } from "@tanstack/react-query";
import { apiError } from "@/lib/apiError";
import { clearBookingKey, getBookingKey } from "@/lib/bookingKey";
import { getMyRequest, type PublicRequest } from "@/services/public.api";

export const MY_REQUEST_KEY = ["myRequest"] as const;

/**
 * Активная заявка этого браузера (по ключу из localStorage).
 * Если заявки больше нет или её закрыли — ключ удаляется и возвращается null.
 */
export const useMyRequest = () =>
  useQuery({
    queryKey: MY_REQUEST_KEY,
    queryFn: async (): Promise<PublicRequest | null> => {
      const token = getBookingKey();
      if (!token) return null;
      try {
        const request = await getMyRequest(token);
        if (request.status === "cancelled") {
          clearBookingKey();
          return null;
        }
        return request;
      } catch (err) {
        if (apiError(err).status === 404) {
          clearBookingKey();
          return null;
        }
        throw err;
      }
    },
  });
