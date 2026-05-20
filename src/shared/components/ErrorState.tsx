import { ReactNode } from "react";
import { Card, CardContent } from "./Card";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }
  return "Не удалось выполнить запрос.";
}

export function ErrorState({
  title = "Ошибка загрузки",
  error,
  action,
}: {
  title?: string;
  error?: unknown;
  action?: ReactNode;
}) {
  return (
    <Card className="border-rose-200 bg-rose-50">
      <CardContent>
        <h2 className="text-base font-semibold text-rose-900">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-rose-800">{getErrorMessage(error)}</p>
        {action ? <div className="mt-4">{action}</div> : null}
      </CardContent>
    </Card>
  );
}
