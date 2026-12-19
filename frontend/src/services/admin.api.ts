import axios from "axios";
import type { PublicRequest, PublicService, RequestStatus } from "./public.api";

export type { RequestStatus };

export type AdminRequest = PublicRequest & { note: string; cancelledByClient: boolean; isNew: boolean };
export type AdminService = PublicService & { isVisible: boolean; sortOrder: number };
export type AdminStats = { unseen: number; pending: number; booked: number; cancelled: number };
export type ServiceInput = { title: string; price: number; durationMin: number };

export const statusLabels: Record<RequestStatus, string> = {
  pending: "Ждёт звонка",
  booked: "Записан",
  cancelled: "Отменена",
};

const LOGIN_PATH = "/admin/login";

// Отдельный клиент для админки: cookie сессии браузер отправляет сам (тот же домен через прокси Next).
const adminApi = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL ?? "/api"}/admin`,
  headers: { "Content-Type": "application/json" },
});

// Сессия истекла или cookie недействительна → на страницу входа.
adminApi.interceptors.response.use(undefined, (error) => {
  const onLoginPage = typeof window !== "undefined" && window.location.pathname === LOGIN_PATH;
  if (axios.isAxiosError(error) && error.response?.status === 401 && !onLoginPage) {
    // Намеренно полная перезагрузка: вместе со страницей из памяти уходят все данные админки.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = LOGIN_PATH;
  }
  return Promise.reject(error);
});

// Вход
export const login = async (body: { email: string; password: string; remember: boolean }) =>
  (await adminApi.post<{ email: string }>("/login", body)).data;
export const logout = async () => {
  await adminApi.post("/logout", {});
};
export const getMe = async () => (await adminApi.get<{ email: string }>("/me")).data;

// Заявки
export const getRequests = async (params: { status?: RequestStatus; q?: string }) =>
  (await adminApi.get<AdminRequest[]>("/requests", { params })).data;
export const getStats = async () => (await adminApi.get<AdminStats>("/stats")).data;
export const patchRequest = async (id: number, body: { status?: RequestStatus; note?: string }) =>
  (await adminApi.patch<AdminRequest>(`/requests/${id}`, body)).data;

// Услуги
export const getAdminServices = async () => (await adminApi.get<AdminService[]>("/services")).data;
export const createService = async (body: ServiceInput) =>
  (await adminApi.post<AdminService>("/services", body)).data;
export const patchService = async (id: number, body: Partial<ServiceInput & { isVisible: boolean }>) =>
  (await adminApi.patch<AdminService>(`/services/${id}`, body)).data;
export const deleteService = async (id: number) => {
  await adminApi.delete(`/services/${id}`);
};
