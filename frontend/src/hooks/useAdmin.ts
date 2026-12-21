import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createService,
  deleteService,
  getAdminServices,
  getMe,
  getStats,
  patchRequest,
  patchService,
  type RequestStatus,
  type ServiceInput,
} from "@/services/admin.api";

export const ADMIN_POLL_MS = 30_000;

export const adminKeys = {
  me: ["admin", "me"] as const,
  stats: ["admin", "stats"] as const,
  requests: ["admin", "requests"] as const,
  services: ["admin", "services"] as const,
};

export const useMe = () => useQuery({ queryKey: adminKeys.me, queryFn: getMe, retry: false, staleTime: Infinity });

export const useStats = () =>
  useQuery({ queryKey: adminKeys.stats, queryFn: getStats, refetchInterval: ADMIN_POLL_MS, staleTime: 0 });

export function usePatchRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: number; status?: RequestStatus; note?: string }) => patchRequest(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminKeys.requests });
      qc.invalidateQueries({ queryKey: adminKeys.stats });
    },
  });
}

export const useAdminServices = () => useQuery({ queryKey: adminKeys.services, queryFn: getAdminServices });

function useInvalidateServices() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: adminKeys.services });
    qc.invalidateQueries({ queryKey: ["services"] });
  };
}

export function useCreateService() {
  const onSuccess = useInvalidateServices();
  return useMutation({ mutationFn: (body: ServiceInput) => createService(body), onSuccess });
}

export function usePatchService() {
  const onSuccess = useInvalidateServices();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: number } & Partial<ServiceInput & { isVisible: boolean }>) =>
      patchService(id, body),
    onSuccess,
  });
}

export function useDeleteService() {
  const onSuccess = useInvalidateServices();
  return useMutation({ mutationFn: (id: number) => deleteService(id), onSuccess });
}
