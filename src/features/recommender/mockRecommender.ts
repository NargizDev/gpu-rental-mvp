import { mibToGib } from "../../shared/lib/format";
import type { Listing } from "../../shared/types";
import type { RecommendationInput, RecommendationOutput, TaskType } from "./types";

const taskComplexity: Record<TaskType, number> = {
  "image-classification": 0.75,
  "nlp-finetune": 1.2,
  rl: 1,
  diffusion: 1.55,
};

const targetVram: Record<TaskType, number> = {
  "image-classification": 12,
  "nlp-finetune": 40,
  rl: 16,
  diffusion: 48,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function round(value: number, digits = 2) {
  const multiplier = 10 ** digits;
  return Math.round(value * multiplier) / multiplier;
}

export function recommendListings(
  input: RecommendationInput,
  listings: Listing[],
): RecommendationOutput[] {
  return listings
    .filter((listing) => listing.gpu.cuda_version_major >= input.minCudaMajor)
    .map((listing) => {
      const vramGb = mibToGib(listing.gpu.total_vram_mib);
      const computeScore = listing.gpu.tflops;
      const vramFit = clamp(vramGb / targetVram[input.taskType], 0.35, 1.6);
      const computeFit = clamp(computeScore / 180, 0.35, 1.4);
      const datasetFactor = Math.max(input.datasetSizeGb, 1) / 20;
      const baseHours = taskComplexity[input.taskType] * (1 + datasetFactor);
      const estimatedTimeHours = clamp(baseHours / (0.55 * vramFit + 0.45 * computeFit), 0.25, 96);
      const estimatedCostUsd = estimatedTimeHours * listing.price_per_hour;
      const confidence = clamp(
        0.65 + 0.18 * Math.min(vramFit, 1) + 0.12 * Math.min(computeFit, 1),
        0.65,
        0.95,
      );

      const reason = `${round(vramGb, 1)} GB VRAM · ${round(computeScore, 1)} TFLOPS · CUDA ${listing.gpu.cuda_version_major}.${listing.gpu.cuda_version_minor} · score ${round(
        (computeScore * vramFit) / Math.max(listing.price_per_hour, 0.01),
        1,
      )}`;

      return {
        listingId: listing.id,
        gpuModel: `${listing.gpu.vendor} ${listing.gpu.model}`.trim(),
        estimatedTimeHours: round(estimatedTimeHours, 2),
        estimatedCostUsd: round(estimatedCostUsd, 2),
        confidence: round(confidence, 2),
        reason,
      };
    })
    .filter(
      (recommendation) =>
        recommendation.estimatedCostUsd <= input.maxBudgetUsd &&
        recommendation.estimatedTimeHours <= input.maxHours,
    )
    .sort((left, right) => {
      if (right.confidence !== left.confidence) {
        return right.confidence - left.confidence;
      }
      return left.estimatedCostUsd - right.estimatedCostUsd;
    })
    .slice(0, 3);
}
