import { useCallback, useEffect, useState } from "react";
import type { Role } from "../../shared/types";

export const API_KEY_STORAGE_KEY = "gpu-rental:api-key:v1";
const API_KEY_EVENT = "gpu-rental:api-key-changed";

export function readApiKeyFromStorage(): string {
  if (typeof window === "undefined") {
    return "";
  }
  return window.localStorage.getItem(API_KEY_STORAGE_KEY) ?? "";
}

export function writeApiKeyToStorage(key: string) {
  if (typeof window === "undefined") {
    return;
  }
  if (key) {
    window.localStorage.setItem(API_KEY_STORAGE_KEY, key);
  } else {
    window.localStorage.removeItem(API_KEY_STORAGE_KEY);
  }
  window.dispatchEvent(new CustomEvent(API_KEY_EVENT));
}

export function detectRole(key: string): Role | null {
  if (key.startsWith("provider-key-")) {
    return "provider";
  }
  if (key.startsWith("client-key-")) {
    return "client";
  }
  return null;
}

export function useApiKey() {
  const [apiKey, setApiKeyState] = useState<string>(() => readApiKeyFromStorage());

  useEffect(() => {
    function syncFromStorage() {
      setApiKeyState(readApiKeyFromStorage());
    }
    window.addEventListener(API_KEY_EVENT, syncFromStorage);
    window.addEventListener("storage", syncFromStorage);
    return () => {
      window.removeEventListener(API_KEY_EVENT, syncFromStorage);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, []);

  const setApiKey = useCallback((key: string) => {
    writeApiKeyToStorage(key.trim());
    setApiKeyState(key.trim());
  }, []);

  return {
    apiKey,
    role: detectRole(apiKey),
    setApiKey,
  };
}
