import { Link } from "react-router-dom";
import { Badge } from "../../shared/components/Badge";
import { buttonClassName } from "../../shared/components/Button";
import { Card, CardContent } from "../../shared/components/Card";

const audiences = [
  {
    eyebrow: "Для ML-инженера",
    title: "Арендуй GPU за минуту",
    text: "Подбери GPU через AI-рекомендер, забронируй через escrow и запусти обучение — результат заберёшь как weights.",
    cta: { to: "/marketplace", label: "Открыть marketplace" },
  },
  {
    eyebrow: "Для владельца GPU",
    title: "Загрузи простаивающие мощности",
    text: "Зарегистрируй GPU, получай задачи, отдавай weights — оплата приходит в GPURENT через смарт-контракт.",
    cta: { to: "/provider", label: "Provider dashboard" },
  },
  {
    eyebrow: "Why blockchain",
    title: "Escrow + репутация",
    text: "Платёж замораживается в контракте до confirm completion. Провайдер не получит токены, пока арендатор не подтвердил результат.",
    cta: { to: "/architecture", label: "Архитектура и Roadmap" },
  },
];

const stack = [
  ["Frontend", "React 18 · TypeScript · Vite · TanStack Query"],
  ["Wallet", "RainbowKit · wagmi · viem · Polygon Amoy"],
  ["Backend", "FastAPI aggregator: listings / artifacts / jobs"],
  ["Blockchain", "Polygon Amoy: GPURENT + Marketplace (live)"],
  ["AI", "Локальная эвристика подбора"],
];

export function LandingPage() {
  return (
    <div className="space-y-12">
      <section className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div>
          <Badge variant="info">MVP demo · blockchain-проект MISIS</Badge>
          <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-tight tracking-tight text-slate-950 md:text-6xl">
            Децентрализованная аренда GPU для ML-задач
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            Маркетплейс, где ML-инженеры арендуют GPU у владельцев игровых и майнинговых ферм
            напрямую — без посредника-агрегатора. Платёж замораживается смарт-контрактом и
            высвобождается после подтверждения результата.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className={buttonClassName({ size: "lg" })} to="/marketplace">
              Открыть Marketplace
            </Link>
            <Link className={buttonClassName({ variant: "secondary", size: "lg" })} to="/recommend">
              Подобрать GPU через AI
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
          <p className="text-sm font-semibold text-slate-950">Под капотом</p>
          <div className="mt-4 grid gap-2">
            {stack.map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-md bg-slate-50 px-4 py-3"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {label}
                </span>
                <span className="text-right text-sm font-semibold text-slate-950">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {audiences.map((item) => (
          <Card key={item.title} className="h-full">
            <CardContent className="flex h-full flex-col">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                {item.eyebrow}
              </p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">{item.title}</h2>
              <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{item.text}</p>
              <Link
                className={buttonClassName({ variant: "secondary", size: "sm", className: "mt-5 w-fit" })}
                to={item.cta.to}
              >
                {item.cta.label}
              </Link>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
