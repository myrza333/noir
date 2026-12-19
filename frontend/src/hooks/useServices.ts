import { useQuery } from "@tanstack/react-query";
import { getServices } from "@/services/public.api";

export const useServices = () => useQuery({ queryKey: ["services"], queryFn: getServices });
