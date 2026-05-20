import { FormEvent, useEffect, useRef, useState } from "react";
import { Badge } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Input } from "../../shared/components/Input";
import { useApiKey } from "./useApiKey";

const QUICK_KEYS = [
  { key: "client-key-1", label: "Client #1" },
  { key: "client-key-2", label: "Client #2" },
  { key: "provider-key-1", label: "Provider #1" },
  { key: "provider-key-2", label: "Provider #2" },
];

export function ApiKeyMenu() {
  const { apiKey, role, setApiKey } = useApiKey();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(apiKey);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(apiKey);
  }, [apiKey]);

  useEffect(() => {
    if (!open) {
      return;
    }
    function onClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setApiKey(draft);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <Button
        size="sm"
        variant={apiKey ? "secondary" : "primary"}
        onClick={() => setOpen((value) => !value)}
      >
        {role === "provider"
          ? "Provider key"
          : role === "client"
            ? "Client key"
            : "Set API key"}
      </Button>

      {open ? (
        <div className="absolute right-0 z-40 mt-2 w-80 rounded-lg border border-slate-200 bg-white p-4 shadow-panel">
          <p className="text-sm font-semibold text-slate-950">Backend X-API-Key</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Ключ шлётся со всех запросов к FastAPI. Хранится в localStorage браузера, не покидает
            устройство.
          </p>

          <form className="mt-3 space-y-3" onSubmit={handleSubmit}>
            <Input
              autoFocus
              placeholder="client-key-1"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              {QUICK_KEYS.map((item) => (
                <button
                  key={item.key}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
                  onClick={() => setDraft(item.key)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button size="sm" type="submit">
                Сохранить
              </Button>
              {apiKey ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setApiKey("");
                    setDraft("");
                    setOpen(false);
                  }}
                >
                  Очистить
                </Button>
              ) : null}
            </div>
          </form>

          {apiKey ? (
            <div className="mt-3 flex items-center justify-between rounded-md bg-slate-50 p-2 text-xs">
              <span className="font-mono text-slate-700">{apiKey}</span>
              <Badge variant={role === "provider" ? "success" : role === "client" ? "info" : "warning"}>
                {role ?? "unknown role"}
              </Badge>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
