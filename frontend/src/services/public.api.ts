import { api } from "@/lib/axios";

// Типы ответов публичного API бэкенда (backend/src/services/*.service.ts).
export type RequestStatus = "pending" | "booked" | "cancelled";

export type PublicService = {
  id: number;
  title: string;
  price: number;
  durationMin: number;
  image: string;
};

export type PublicRequest = {
  id: number;
  serviceId: number;
  serviceTitle: string;
  name: string;
  phone: string;
  status: RequestStatus;
  createdAt: string;
};

export type CreateRequestBody = { serviceId: number; name: string; phone: string };

const tokenHeader = (token: string) => ({ headers: { "X-Cancel-Token": token } });

export const getServices = async () => (await api.get<PublicService[]>("/services")).data;

export const createRequest = async (body: CreateRequestBody) =>
  (await api.post<{ request: PublicRequest; cancelToken: string }>("/requests", body)).data;

export const getMyRequest = async (token: string) =>
  (await api.get<{ request: PublicRequest }>("/requests/mine", tokenHeader(token))).data.request;

export const cancelMyRequest = async (token: string) =>
  (await api.post<{ request: PublicRequest }>("/requests/mine/cancel", {}, tokenHeader(token))).data.request;
