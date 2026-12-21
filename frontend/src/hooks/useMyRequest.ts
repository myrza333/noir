import { useQuery } from "@tanstack/react-query";
import { apiError } from "@/lib/apiError";
import { clearBookingKey, getBookingKey } from "@/lib/bookingKey";
import { getMyRequest, type PublicRequest } from "@/services/public.api";

export const MY_REQUEST_KEY = ["myRequest"] as const;

export const useMyRequest = () =>
  useQuery({
    queryKey: MY_REQUEST_KEY,
    queryFn: async (): Promise<PublicRequest | null> => {
      const token = getBookingKey();
      if (!token) return null;
      try {
        const request = await getMyRequest(token);
        if (request.status !== "cancelled") return request;
      } catch (err) {
        if (apiError(err).status !== 404) throw err;
      }

      clearBookingKey();
      return null;
    },
  });
