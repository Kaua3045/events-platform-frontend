import { FetchError } from "ofetch";
import type { Ref } from "vue";

type HttpMethod =
  | "GET"
  | "HEAD"
  | "PATCH"
  | "POST"
  | "PUT"
  | "DELETE"
  | "CONNECT"
  | "OPTIONS"
  | "TRACE"
  | "get"
  | "head"
  | "patch"
  | "post"
  | "put"
  | "delete"
  | "connect"
  | "options"
  | "trace";

export type ApiResponse<T> =
  | { status: "success"; statusCode: number; data: T }
  | {
      status: "error";
      statusCode: number;
      message: string;
      errors: { property: string; message: string }[];
      timestamp: string;
    };

export type ApiErrorResponse = {
  message: string;
  errors: { field: string; message: string }[];
  timestamp: string;
};

export async function useBackendApi<T>(
  path: string,
  method: HttpMethod = "GET",
  options: {
    headers?: Record<string, string>;
    body?: any;
    params?: Record<string, any>;
  } = {}
): Promise<ApiResponse<T>> {
  const config = useRuntimeConfig();
  return baseFetch<T>(`${config.backendUrl}${path}`, method, options);
}

export async function useBffApi<T>(
  path: string,
  method: HttpMethod = "GET",
  options: {
    headers?: Record<string, string>;
    body?: any;
    params?: Record<string, any>;
  } = {}
): Promise<ApiResponse<T>> {
  const config = useRuntimeConfig();
  return baseFetch<T>(`${config.public.apiUrl}${path}`, method, options);
}

async function baseFetch<T>(
  url: string,
  method: HttpMethod,
  {
    headers,
    body,
    params,
  }: {
    headers?: Record<string, string>;
    body?: any;
    params?: Record<string, any>;
  }
): Promise<ApiResponse<T>> {
  try {
    const response = await $fetch.raw<T>(url, {
      method,
      headers: { "Content-Type": "application/json", ...headers },
      ...(method !== "GET" && method !== "HEAD" ? { body } : {}),
      ...(params ? { params } : {}),
      credentials: "include",
    });

    if (
      typeof response._data === "object" &&
      response._data !== null &&
      "status" in response._data &&
      (response._data.status === "success" || response._data.status === "error")
    ) {
      return response._data as unknown as ApiResponse<T>;
    }

    return {
      status: "success",
      statusCode: response.status,
      data: response._data as T,
    };
  } catch (error) {
    if (error instanceof FetchError) {
      const { message, errors, timestamp } = error.response?._data || {};
      return {
        status: "error",
        statusCode: error.statusCode ?? 400,
        message,
        errors: errors || [],
        timestamp: timestamp || new Date().toISOString(),
      };
    }
    return {
      status: "error",
      statusCode: 500,
      message: "Unexpected error",
      errors: [],
      timestamp: new Date().toISOString(),
    };
  }
}

export async function useApi<T>(
  path: string,
  method: HttpMethod = "GET",
  options: {
    headers?: Record<string, string>;
    body?: any;
    params?: Record<string, any>;
    isSubmitting?: Ref<boolean>;
  } = {},
  isCallBff: boolean = false
): Promise<ApiResponse<T>> {
  const submitting = options.isSubmitting;

  if (submitting) submitting.value = true;

  try {
    if (isCallBff) {
      return await useBffApi<T>(path, method, options);
    } else {
      return await useBackendApi<T>(path, method, options);
    }
  } finally {
    if (submitting) submitting.value = false;
  }
}
