import { API_KEY_STORAGE_KEY } from "../../features/auth/useApiKey";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(
  /\/$/,
  "",
);

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

function buildUrl(path: string) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function readApiKey(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage.getItem(API_KEY_STORAGE_KEY);
}

async function parseResponse(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";
  if (response.status === 204) {
    return undefined;
  }
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

function errorMessage(payload: unknown, fallback: string) {
  if (payload && typeof payload === "object" && "detail" in payload) {
    const detail = (payload as { detail?: unknown }).detail;
    if (typeof detail === "string") {
      return detail;
    }
  }
  if (typeof payload === "string" && payload.trim()) {
    return payload;
  }
  return fallback;
}

function isFormData(value: unknown): value is FormData {
  return typeof FormData !== "undefined" && value instanceof FormData;
}

function buildRequestInit(options: RequestOptions): RequestInit {
  const headers = new Headers(options.headers);
  const apiKey = readApiKey();
  if (apiKey && !headers.has("x-api-key")) {
    headers.set("x-api-key", apiKey);
  }

  const hasBody = options.body !== undefined;
  let body: BodyInit | undefined;

  if (hasBody) {
    if (isFormData(options.body)) {
      body = options.body;
      headers.delete("content-type");
    } else {
      body = JSON.stringify(options.body);
      if (!headers.has("content-type")) {
        headers.set("content-type", "application/json");
      }
    }
  }

  return {
    ...options,
    headers,
    body,
  };
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(buildUrl(path), buildRequestInit(options));

  const payload = await parseResponse(response);

  if (!response.ok) {
    throw new ApiError(
      errorMessage(payload, `API request failed: ${response.status}`),
      response.status,
      payload,
    );
  }

  return payload as T;
}

export async function apiDownloadBlob(path: string, options: RequestOptions = {}): Promise<Blob> {
  const response = await fetch(buildUrl(path), buildRequestInit(options));
  if (!response.ok) {
    const payload = await parseResponse(response);
    throw new ApiError(
      errorMessage(payload, `API download failed: ${response.status}`),
      response.status,
      payload,
    );
  }
  return response.blob();
}

export { API_BASE_URL };
