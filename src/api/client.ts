import axios, { type AxiosRequestConfig } from "axios";
import { environment } from "@/src/config/env";
import { parseAPIError } from "./errors";

export const apiClient = axios.create({
  baseURL: environment.apiUrl,
  timeout: 20_000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

let getAccessToken: (() => string | null | Promise<string | null>) | undefined;

export function registerAccessTokenResolver(resolver?: typeof getAccessToken) {
  getAccessToken = resolver;
}

apiClient.interceptors.request.use(async (config) => {
  const token = await getAccessToken?.();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(parseAPIError(error)),
);

export async function request<TResponse, TBody = unknown>(
  config: AxiosRequestConfig<TBody>,
  signal?: AbortSignal,
): Promise<TResponse> {
  const response = await apiClient.request<TResponse>({ ...config, signal });
  return response.data;
}
