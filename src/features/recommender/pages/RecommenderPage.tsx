import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "../../../shared/components/Badge";
import { Button } from "../../../shared/components/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../shared/components/Card";
import { EmptyState } from "../../../shared/components/EmptyState";
import { ErrorState } from "../../../shared/components/ErrorState";
import { Input } from "../../../shared/components/Input";
import { LoadingState } from "../../../shared/components/LoadingState";
import { PageHeader } from "../../../shared/components/PageHeader";
import { Select } from "../../../shared/components/Select";
import { formatNumber, formatUsd } from "../../../shared/lib/format";
import { useListings } from "../../listings/api";
import { recommendListings } from "../mockRecommender";
import type { RecommendationOutput, TaskType } from "../types";

const taskLabels: Record<TaskType, string> = {
  "image-classification": "Image classification",
  "nlp-finetune": "NLP fine-tune",
  rl: "Reinforcement learning",
  diffusion: "Diffusion",
};

export function RecommenderPage() {
  const navigate = useNavigate();
  const listingsQuery = useListings();
  const [taskType, setTaskType] = useState<TaskType>("image-classification");
  const [datasetSizeGb, setDatasetSizeGb] = useState("10");
  const [maxBudgetUsd, setMaxBudgetUsd] = useState("25");
  const [maxHours, setMaxHours] = useState("8");
  const [minCudaMajor, setMinCudaMajor] = useState("11");
  const [results, setResults] = useState<RecommendationOutput[] | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!listingsQuery.data) {
      return;
    }
    setResults(
      recommendListings(
        {
          taskType,
          datasetSizeGb: Number(datasetSizeGb),
          maxBudgetUsd: Number(maxBudgetUsd),
          maxHours: Number(maxHours),
          minCudaMajor: Number(minCudaMajor),
        },
        listingsQuery.data,
      ),
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="MVP heuristic"
        title="AI-рекомендер GPU"
        description="Эвристика без обучения: score = (TFLOPS × VRAM-fit) / price, плюс фильтры по CUDA, бюджету и лимиту времени."
      />

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Параметры ML-задачи</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleSubmit}>
              <Select
                label="Тип задачи"
                value={taskType}
                onChange={(event) => setTaskType(event.target.value as TaskType)}
              >
                {Object.entries(taskLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
              <Input
                label="Размер датасета, GB"
                min="0.1"
                step="0.1"
                type="number"
                value={datasetSizeGb}
                onChange={(event) => setDatasetSizeGb(event.target.value)}
              />
              <Input
                label="Макс. бюджет, USD"
                min="0"
                step="0.01"
                type="number"
                value={maxBudgetUsd}
                onChange={(event) => setMaxBudgetUsd(event.target.value)}
              />
              <Input
                label="Макс. время, часов"
                min="0.5"
                step="0.5"
                type="number"
                value={maxHours}
                onChange={(event) => setMaxHours(event.target.value)}
              />
              <Input
                label="Мин. CUDA major"
                min="0"
                step="1"
                type="number"
                value={minCudaMajor}
                onChange={(event) => setMinCudaMajor(event.target.value)}
                hint="Например 12 для свежих PyTorch builds"
              />
              <Button disabled={listingsQuery.isLoading || listingsQuery.isError} type="submit">
                Подобрать GPU
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="rounded-md border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
            <strong>Это MVP-эвристика, не ML-модель.</strong> Она читает доступные листинги из{" "}
            <code>GET /listings</code>, считает простой score по VRAM, TFLOPS и цене, фильтрует по
            CUDA / бюджету / времени и возвращает топ-3. 
          </div>

          {listingsQuery.isLoading ? <LoadingState label="Загружаем листинги для подбора..." /> : null}
          {listingsQuery.isError ? (
            <ErrorState
              title="Не удалось получить листинги"
              error={listingsQuery.error}
              action={
                <Button variant="secondary" onClick={() => listingsQuery.refetch()}>
                  Повторить
                </Button>
              }
            />
          ) : null}

          {results === null && listingsQuery.isSuccess ? (
            <EmptyState
              title="Заполните параметры и запустите подбор"
              description="Рекомендер вернёт до трёх GPU, которые укладываются в фильтры."
            />
          ) : null}

          {results?.length === 0 ? (
            <EmptyState
              title="Нет GPU, которые укладываются в ограничения"
              description="Увеличьте бюджет/время, ослабьте требование к CUDA или зарегистрируйте более дешёвый листинг."
            />
          ) : null}

          {results?.map((recommendation, index) => (
            <Card key={recommendation.listingId}>
              <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="info">#{index + 1}</Badge>
                    <h2 className="text-lg font-semibold text-slate-950">
                      {recommendation.gpuModel}
                    </h2>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{recommendation.reason}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-sm">
                    <Badge>Время: {formatNumber(recommendation.estimatedTimeHours)} ч</Badge>
                    <Badge>Стоимость: {formatUsd(recommendation.estimatedCostUsd)}</Badge>
                    <Badge variant="success">
                      Confidence: {formatNumber(recommendation.confidence * 100, 0)}%
                    </Badge>
                  </div>
                </div>
                <Button onClick={() => navigate(`/jobs/new?listingId=${recommendation.listingId}`)}>
                  Создать job с этим GPU
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
