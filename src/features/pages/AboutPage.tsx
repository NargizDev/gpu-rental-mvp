import { Badge } from "../../shared/components/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "../../shared/components/Card";
import { PageHeader } from "../../shared/components/PageHeader";

type CompetitorRow = {
  criterion: string;
  vast: string;
  runpod: string;
  akash: string;
  render: string;
  ionet: string;
  gpurent: string;
};

const competitors: CompetitorRow[] = [
  {
    criterion: "Модель доверия",
    vast: "Центр.",
    runpod: "Центр.",
    akash: "Децентр.",
    render: "Децентр.",
    ionet: "Децентр.",
    gpurent: "Децентр.",
  },
  {
    criterion: "Комиссия платформы",
    vast: "7–20%",
    runpod: "7–15%",
    akash: "~20%",
    render: "~10–15%",
    ionet: "~15%",
    gpurent: "5%",
  },
  {
    criterion: "Эскроу через смарт-контракт",
    vast: "—",
    runpod: "—",
    akash: "частично",
    render: "частично",
    ionet: "—",
    gpurent: "✓",
  },
  {
    criterion: "Репутация on-chain",
    vast: "—",
    runpod: "—",
    akash: "—",
    render: "—",
    ionet: "—",
    gpurent: "✓",
  },
  {
    criterion: "ML-API (.onnx + dataset)",
    vast: "—",
    runpod: "—",
    akash: "—",
    render: "—",
    ionet: "—",
    gpurent: "✓",
  },
  {
    criterion: "AI-подбор GPU под задачу",
    vast: "—",
    runpod: "—",
    akash: "—",
    render: "—",
    ionet: "—",
    gpurent: "MVP-эвристика",
  },
  {
    criterion: "Utility-токен",
    vast: "—",
    runpod: "—",
    akash: "AKT",
    render: "RNDR",
    ionet: "IO",
    gpurent: "GPURENT",
  },
  {
    criterion: "Slashing провайдера за диспут",
    vast: "—",
    runpod: "—",
    akash: "—",
    render: "—",
    ionet: "—",
    gpurent: "✓ (10% стейка)",
  },
];

const tokenParams = [
  ["Стандарт", "ERC-20 + ERC20Burnable (OpenZeppelin)"],
  ["Название", "GPU Rental Token"],
  ["Символ", "GPURENT"],
  ["Decimals", "18"],
  ["Initial supply", "100 000 000 (100M)"],
  ["Эмиссия", "Закрыта (внешней mint нет)"],
  ["Supply-модель", "Дефляционная (cap + burn 2.5% от каждой транзакции)"],
];

const distribution = [
  { category: "Treasury (протокол)", percent: "40%", tokens: "40 000 000", purpose: "Операционные расходы, гранты провайдерам, ликвидность" },
  { category: "Команда", percent: "15%", tokens: "15 000 000", purpose: "Vesting 2 года, cliff 6 месяцев" },
  { category: "Ранние провайдеры", percent: "20%", tokens: "20 000 000", purpose: "Bootstrap-incentive для первых провайдеров" },
  { category: "IDO / публичное распределение", percent: "20%", tokens: "20 000 000", purpose: "Ликвидность на DEX, широкое распределение" },
  { category: "Резерв (экосистема / DAO)", percent: "5%", tokens: "5 000 000", purpose: "Будущие интеграции, governance" },
];

const supplyScenarios = [
  { scenario: "Bear", hoursPerDay: "100", burnPerDay: "50", burnPerYear: "18 250", year1: "99 981 750", year3: "99 945 250" },
  { scenario: "Base", hoursPerDay: "1 000", burnPerDay: "500", burnPerYear: "182 500", year1: "99 817 500", year3: "99 452 500" },
  { scenario: "Bull", hoursPerDay: "10 000", burnPerDay: "5 000", burnPerYear: "1 825 000", year1: "98 175 000", year3: "94 525 000" },
  { scenario: "Hyper", hoursPerDay: "100 000", burnPerDay: "50 000", burnPerYear: "18 250 000", year1: "81 750 000", year3: "45 250 000" },
];

export function AboutPage() {
  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Экономика и tokenomics · Александр"
        title="О проекте"
        description="Зачем нужен GPURENT, чем мы отличаемся от Vast.ai и Akash, как устроены токен и комиссия 5%, и где здесь AI."
      />

      <Card>
        <CardHeader>
          <CardTitle>1. Проблема и решение</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-6 text-slate-700">
          <p>
            Рынок GPU-аренды для ML растёт, но остаётся асимметричным. Владельцы игровых и
            майнинговых ферм держат мощности простаивающими, а ML-инженеры либо переплачивают в
            AWS/GCP/Azure, либо мирятся с ограничениями Vast.ai и RunPod: комиссии 7–20%,
            отсутствие гарантий выплат, необходимость доверять третьей стороне.
          </p>
          <p>
            Централизованные сервисы решают ликвидность, но создают новую проблему — доверие и
            концентрацию риска. Провайдер может не получить оплату при споре. Клиент не защищён от
            провайдера, ушедшего в офлайн посреди задачи. Платформа берёт комиссию без обоснования
            через смарт-логику.
          </p>
          <p>
            <strong>Решение:</strong> смарт-контракт на Polygon Amoy выступает нейтральным арбитром
            — деньги клиента в эскроу, не могут быть присвоены провайдером или платформой до{" "}
            <code>confirmCompletion</code>. Поверх этого — AI-рекомендатор, превращающий
            маркетплейс в специализированный инструмент для ML-инженеров.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>2. Анализ конкурентов</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Никто не закрывает одновременно все оси: эскроу + ML-пайплайн + AI-подбор +
              минимальная комиссия
            </p>
          </div>
          <Badge variant="info">наша ниша</Badge>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-medium">Критерий</th>
                  <th className="py-2 pr-3 font-medium">Vast.ai</th>
                  <th className="py-2 pr-3 font-medium">RunPod</th>
                  <th className="py-2 pr-3 font-medium">Akash</th>
                  <th className="py-2 pr-3 font-medium">Render</th>
                  <th className="py-2 pr-3 font-medium">io.net</th>
                  <th className="py-2 pr-3 font-medium text-slate-950">GPURENT</th>
                </tr>
              </thead>
              <tbody>
                {competitors.map((row) => (
                  <tr key={row.criterion} className="border-b border-slate-100">
                    <td className="py-2 pr-3 font-semibold text-slate-950">{row.criterion}</td>
                    <td className="py-2 pr-3 text-slate-600">{row.vast}</td>
                    <td className="py-2 pr-3 text-slate-600">{row.runpod}</td>
                    <td className="py-2 pr-3 text-slate-600">{row.akash}</td>
                    <td className="py-2 pr-3 text-slate-600">{row.render}</td>
                    <td className="py-2 pr-3 text-slate-600">{row.ionet}</td>
                    <td className="py-2 pr-3 font-semibold text-slate-950">{row.gpurent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>3.1 Почему ML-инженер выберет GPURENT</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-slate-700">
            <ValueRow
              title="Гарантия результата через эскроу"
              text="Деньги заморожены в Marketplace.sol до confirmCompletion. Провайдер не получит токены, пока клиент не подтвердит результат. При диспуте админ возвращает сумму + slash 10% стейка провайдера."
            />
            <ValueRow
              title="Стандартизированный ML-пайплайн"
              text=".onnx + dataset uploads через агрегатор, провайдер поднимает изолированный Docker-контейнер с фиксированным образом. Не нужно настраивать CUDA-версии на стороне провайдера."
            />
            <ValueRow
              title="AI-подбор GPU"
              text="Вместо ручного сравнения по TFLOPS/VRAM — указываете тип задачи и бюджет, получаете top-3 с прогнозом времени и стоимости."
            />
            <ValueRow
              title="Прозрачная репутация on-chain"
              text="Рейтинг в ProviderReputation.sol — нельзя накрутить или сбросить новым аккаунтом. Каждая оценка привязана к завершённой транзакции."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>3.2 Почему провайдер подключится к GPURENT</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-slate-700">
            <ValueRow
              title="95% от каждой брони"
              text="RunPod/Vast.ai забирают 7–20%. Наш Marketplace — 5%, из которых 2.5% в treasury и 2.5% сжигаются. Провайдер получает 95%."
            />
            <ValueRow
              title="Монетизация простоя"
              text="Игровая RTX 4090 или списанная майнинговая ферма выставляется одной формой. Provider-агент сам принимает задачи, поднимает Docker и загружает результат."
            />
            <ValueRow
              title="Стейк как обеспечение, не налог"
              text="Минимум 1000 GPURENT в ProviderReputation. Пока работаешь честно — стейк твой. При диспуте slashBps = 10%, а не блокировка аккаунта."
            />
            <ValueRow
              title="Репутация = on-chain актив"
              text="Высокий рейтинг + длинная история приоритетно рекомендуются AI-сервисом. Это конкурентное преимущество, которое нельзя купить."
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>4. Tokenomics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-base font-semibold text-slate-950">Три экономические функции</h3>
            <ol className="mt-3 grid gap-3 text-sm leading-6 text-slate-700 md:grid-cols-3">
              <li className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                  1. Расчётная единица
                </span>
                <p className="mt-2">
                  Все платежи проходят через GPURENT. Чем больше GPU-часов продаётся — тем больше
                  оборот токена. Прямая связь использования и спроса.
                </p>
              </li>
              <li className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                  2. Стейкинг провайдеров
                </span>
                <p className="mt-2">
                  Минимум 1000 GPURENT в ProviderReputation, чтобы листить GPU. Создаёт спрос со
                  стороны провайдеров и Sybil-resistance: дешевле работать честно, чем покупать
                  токены заново после slashing.
                </p>
              </li>
              <li className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                  3. Дефляционный burn
                </span>
                <p className="mt-2">
                  2.5% от каждой транзакции уничтожается через ERC20Burnable.burn. Фиксированный
                  supply + постоянное сжигание = убывающее обращение (аналог BNB burn).
                </p>
              </li>
            </ol>
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-950">Параметры токена</h3>
            <div className="mt-3 grid gap-2">
              {tokenParams.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-md bg-slate-50 px-4 py-2 text-sm">
                  <span className="font-medium text-slate-600">{label}</span>
                  <span className="text-right font-semibold text-slate-950">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-950">Распределение initial supply</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-medium">Категория</th>
                    <th className="py-2 pr-3 font-medium">%</th>
                    <th className="py-2 pr-3 font-medium">Токенов</th>
                    <th className="py-2 pr-3 font-medium">Назначение</th>
                  </tr>
                </thead>
                <tbody>
                  {distribution.map((row) => (
                    <tr key={row.category} className="border-b border-slate-100">
                      <td className="py-2 pr-3 font-semibold text-slate-950">{row.category}</td>
                      <td className="py-2 pr-3 text-slate-600">{row.percent}</td>
                      <td className="py-2 pr-3 font-mono text-xs text-slate-600">{row.tokens}</td>
                      <td className="py-2 pr-3 text-slate-600">{row.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-950">Распределение брони (confirmCompletion)</h3>
            <pre className="mt-3 overflow-x-auto rounded-md bg-slate-950 p-4 text-xs leading-6 text-slate-100">
{`amount         = price_per_hour × duration_hours
feeTotal       = amount × 500 / 10000        // 5%
treasuryShare  = feeTotal / 2                // 2.5% → treasury
burnShare      = feeTotal − treasuryShare    // 2.5% → ERC20Burnable.burn()
providerAmount = amount − feeTotal           // 95% → провайдер`}
            </pre>
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-950">
              Моделирование supply — 3 года
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Допущение: 2 USD ≈ 20 GPURENT, burn 0.5 GPURENT за GPU-час.
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-medium">Сценарий</th>
                    <th className="py-2 pr-3 font-medium">GPU-часов/день</th>
                    <th className="py-2 pr-3 font-medium">Burn/день</th>
                    <th className="py-2 pr-3 font-medium">Burn/год</th>
                    <th className="py-2 pr-3 font-medium">Supply ч/з 1 год</th>
                    <th className="py-2 pr-3 font-medium">Supply ч/з 3 года</th>
                  </tr>
                </thead>
                <tbody>
                  {supplyScenarios.map((row) => (
                    <tr key={row.scenario} className="border-b border-slate-100">
                      <td className="py-2 pr-3 font-semibold text-slate-950">{row.scenario}</td>
                      <td className="py-2 pr-3 text-slate-600">{row.hoursPerDay}</td>
                      <td className="py-2 pr-3 text-slate-600">{row.burnPerDay}</td>
                      <td className="py-2 pr-3 text-slate-600">{row.burnPerYear}</td>
                      <td className="py-2 pr-3 font-mono text-xs text-slate-600">{row.year1}</td>
                      <td className="py-2 pr-3 font-mono text-xs text-slate-600">{row.year3}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              Даже при умеренном росте (Base) токен дефляционен. При выходе на масштаб Hyper
              (~100k GPU-часов/день) за 3 года из обращения уходит более 55M токенов — больше
              половины supply. Дополнительно: при 1000 провайдерах × 1000 GPURENT стейка = 1M
              GPURENT locked.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>5. AI-рекомендатор: текущее состояние и Roadmap</CardTitle>
          </div>
          <Badge variant="info">honest framing</Badge>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-6 text-slate-700">
          <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
            <strong className="text-amber-900">MVP (текущая реализация):</strong>{" "}
            детерминированная эвристика на фронте — <code>score = (TFLOPS × VRAM-fit) / price</code>{" "}
            + фильтры по типу задачи, бюджету, времени и CUDA-версии. Top-3 формируется по{" "}
            <code>confidence = f(VRAM-fit, compute-fit)</code>. Это не ML-модель, а быстрая
            детерминированная функция — мы намеренно не выдаём её за нейросеть.
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-950">
              Зачем регрессор, а не лучше эвристика
            </h3>
            <p className="mt-2">
              Эвристика хорошо ранжирует листинги, но не предсказывает{" "}
              <em>фактическое время обучения</em> на конкретной задаче — это уже регрессионная
              задача с обобщением на новые комбинации (task, GPU), которых не было в обучающей
              выборке. Регрессор на бенчмарках даёт прогноз с confidence-интервалом и обновляется
              по мере накопления реальных завершённых job'ов на платформе — это создаёт lock-in,
              которого у конкурентов нет.
            </p>
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-950">Спецификация эндпоинта</h3>
            <pre className="mt-3 overflow-x-auto rounded-md bg-slate-950 p-4 text-xs leading-6 text-slate-100">
{`POST /recommendations          # backend endpoint, 

Request:
{
  "task_type": "image-classification" | "nlp-finetune"
             | "rl" | "diffusion" | "cv",
  "dataset_size_gb": 12.5,
  "max_budget_usd": 20.0,
  "max_hours": 8.0
}

Response:
{
  "recommendations": [
    {
      "listing_id": 7,
      "gpu_model": "RTX 4090",
      "vram_mib": 24576,
      "estimated_hours": 3.2,
      "estimated_cost_usd": 6.4,
      "price_per_hour": 2.0,
      "confidence": 0.87
    },
    ...
  ]
}`}
            </pre>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>6. Заключение</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-6 text-slate-700">
          <p>
            GPURENT — инфраструктура для ML-рынка, где доверие обеспечивается не репутацией
            платформы, а кодом смарт-контракта. Токен — не украшение, а единственный расчётный
            инструмент, позволяющий реализовать эскроу, staking и burn в едином механизме.
          </p>
          <p>
            <strong>Три ключевых дифференциатора:</strong> эскроу + on-chain репутация + slashing
            (trustless гарантии); стандартизированный ML-пайплайн (.onnx + dataset + Docker);
            AI-рекомендатор.
          </p>
          <p>
            Экономика построена так, чтобы интересы всех сторон совпадали: провайдеры заинтересованы
            в росте сети (больше задач → выше цена их стейка); клиенты — в надёжных провайдерах
            (их обеспечивает staking + slashing); ранние holders выигрывают от дефляции при росте
            оборота. Не нулевая игра, а экосистема с выровненными стимулами.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function ValueRow({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-md bg-slate-50 p-3">
      <h4 className="font-semibold text-slate-950">{title}</h4>
      <p className="mt-1">{text}</p>
    </div>
  );
}
