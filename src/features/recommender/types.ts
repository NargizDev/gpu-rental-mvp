export type TaskType = "image-classification" | "nlp-finetune" | "rl" | "diffusion";

export type RecommendationInput = {
  taskType: TaskType;
  datasetSizeGb: number;
  maxBudgetUsd: number;
  maxHours: number;
  minCudaMajor: number;
};

export type RecommendationOutput = {
  listingId: number;
  gpuModel: string;
  estimatedTimeHours: number;
  estimatedCostUsd: number;
  confidence: number;
  reason: string;
};
