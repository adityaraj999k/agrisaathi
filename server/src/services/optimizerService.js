import { sumCostPerAcre } from './cropAdvisorService.js';

/**
 * Module C — Crop Profit & Resource Optimization Engine
 *
 * Implements:
 * 1. Profit Calculator (per-acre & parcel-level cost/revenue/profit)
 * 2. Greedy Baseline (ranked by profit per unit of the active constraint resource)
 * 3. Exact 0/1 Knapsack Dynamic Programming for a single-resource constraint (budget OR land)
 * 4. Multi-constraint Heuristic Extension (when budget + land + optional water are enforced simultaneously)
 *
 * Clearly documents assumptions: ordinary 0/1 Knapsack DP optimizes only ONE discrete resource constraint
 * and does not model crop rotation, agronomic diversification, or inter-crop synergies automatically.
 */

export function buildCandidateParcels(crops, { parcelSizeAcres = 1, maxLandAcres = 4, allowSplitPlots = true } = {}) {
  const items = [];
  const step = Math.max(0.5, Number(parcelSizeAcres) || 1);
  const maxCopiesPerCrop = allowSplitPlots ? Math.max(1, Math.floor(maxLandAcres / step)) : 1;

  for (const crop of crops) {
    const costPerAcre = sumCostPerAcre(crop.costAssumptionsPerAcre);
    const midYield = (crop.expectedYieldQuintalsPerAcre.min + crop.expectedYieldQuintalsPerAcre.max) / 2;
    const revenuePerAcre = Math.round(midYield * crop.referencePricePerQuintal);
    const profitPerAcre = revenuePerAcre - costPerAcre;

    const parcelCost = Math.round(costPerAcre * step);
    const parcelRevenue = Math.round(revenuePerAcre * step);
    const parcelProfit = parcelRevenue - parcelCost;
    const parcelWater = Math.round((crop.waterMm || 400) * step);

    // Build bounded parcel lots (0/1 items) up to maxCopiesPerCrop (capped to keep DP crisp & diversified)
    const copies = Math.min(maxCopiesPerCrop, 4);
    for (let k = 1; k <= copies; k++) {
      items.push({
        itemId: `${crop.slug}#lot${k}`,
        cropId: crop._id?.toString() || crop.slug,
        slug: crop.slug,
        cropName: crop.name,
        lotNumber: k,
        acres: step,
        cost: parcelCost,
        revenue: parcelRevenue,
        profit: parcelProfit,
        waterMm: parcelWater,
      });
    }
  }
  return items;
}

function aggregateByCrop(selectedItems) {
  const byCrop = new Map();
  for (const item of selectedItems) {
    const existing = byCrop.get(item.slug);
    if (existing) {
      existing.allocatedAcres = +(existing.allocatedAcres + item.acres).toFixed(2);
      existing.estimatedCost += item.cost;
      existing.estimatedRevenue += item.revenue;
      existing.estimatedProfit += item.profit;
      existing.waterMm += item.waterMm;
    } else {
      byCrop.set(item.slug, {
        cropId: item.cropId,
        slug: item.slug,
        cropName: item.cropName,
        allocatedAcres: item.acres,
        estimatedCost: item.cost,
        estimatedRevenue: item.revenue,
        estimatedProfit: item.profit,
        waterMm: item.waterMm,
      });
    }
  }
  return Array.from(byCrop.values());
}

function summarizeSelection(selectedItems) {
  const selectedCrops = aggregateByCrop(selectedItems);
  const totalCost = selectedItems.reduce((s, x) => s + x.cost, 0);
  const totalRevenue = selectedItems.reduce((s, x) => s + x.revenue, 0);
  const totalProfit = selectedItems.reduce((s, x) => s + x.profit, 0);
  const usedAcres = +selectedItems.reduce((s, x) => s + x.acres, 0).toFixed(2);
  const usedWaterMm = selectedItems.reduce((s, x) => s + x.waterMm, 0);
  return {
    selectedCrops,
    estimates: { totalCost, totalRevenue, totalProfit, usedAcres, usedWaterMm },
  };
}

/**
 * Greedy baseline for a single resource ('budget' or 'land')
 */
export function solveGreedySingleResource(items, { resource = 'budget', capacity }) {
  const positiveItems = items.filter((it) => it.profit > 0 && (resource === 'budget' ? it.cost > 0 : it.acres > 0));
  const sorted = [...positiveItems].sort((a, b) => {
    const ratioA = a.profit / (resource === 'budget' ? a.cost : a.acres);
    const ratioB = b.profit / (resource === 'budget' ? b.cost : b.acres);
    return ratioB - ratioA;
  });

  let used = 0;
  const chosen = [];
  for (const item of sorted) {
    const weight = resource === 'budget' ? item.cost : item.acres;
    if (used + weight <= capacity + 1e-9) {
      chosen.push(item);
      used += weight;
    }
  }
  return summarizeSelection(chosen);
}

/**
 * Exact 0/1 Knapsack Dynamic Programming for a single resource ('budget' or 'land').
 * Uses discrete unit scaling so DP runs in < 5ms while remaining exact for quantized resource units.
 */
export function solveKnapsackDPSingleResource(items, { resource = 'budget', capacity }) {
  const positiveItems = items.filter((it) => it.profit > 0 && (resource === 'budget' ? it.cost > 0 : it.acres > 0));
  if (positiveItems.length === 0 || capacity <= 0) {
    return { ...summarizeSelection([]), dpScaleUnit: resource === 'budget' ? 500 : 0.5 };
  }

  // Scale weights into integer DP states (budget quantized to ₹500 or ₹100; land quantized to 0.5 acres)
  const scaleUnit = resource === 'budget' ? Math.max(100, Math.ceil(capacity / 400)) : 0.5;
  const W = Math.floor(capacity / scaleUnit);

  const weights = positiveItems.map((it) =>
    resource === 'budget' ? Math.ceil(it.cost / scaleUnit) : Math.round(it.acres / scaleUnit)
  );
  const values = positiveItems.map((it) => it.profit);
  const n = positiveItems.length;

  // Standard 2D DP table for clear reconstruction
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(W + 1));

  for (let i = 1; i <= n; i++) {
    const wt = weights[i - 1];
    const val = values[i - 1];
    for (let w = 0; w <= W; w++) {
      dp[i][w] = dp[i - 1][w];
      if (wt <= w && dp[i - 1][w - wt] + val > dp[i][w]) {
        dp[i][w] = dp[i - 1][w - wt] + val;
      }
    }
  }

  const chosen = [];
  let remW = W;
  for (let i = n; i >= 1; i--) {
    if (dp[i][remW] !== dp[i - 1][remW]) {
      chosen.push(positiveItems[i - 1]);
      remW -= weights[i - 1];
    }
  }

  return {
    ...summarizeSelection(chosen.reverse()),
    dpScaleUnit: scaleUnit,
  };
}

/**
 * Multi-constraint heuristic extension (Budget + Land + optional Water).
 * Ranks items by profit per normalized combined resource consumption, then attempts 1-swap improvement.
 */
export function solveMultiConstraintHeuristic(items, { budget, landAcres, waterBudgetMm = null }) {
  const positiveItems = items.filter((it) => it.profit > 0);
  const scored = [...positiveItems].sort((a, b) => {
    const normA =
      a.cost / Math.max(1, budget) +
      a.acres / Math.max(0.1, landAcres) +
      (waterBudgetMm ? a.waterMm / Math.max(1, waterBudgetMm) : 0);
    const normB =
      b.cost / Math.max(1, budget) +
      b.acres / Math.max(0.1, landAcres) +
      (waterBudgetMm ? b.waterMm / Math.max(1, waterBudgetMm) : 0);
    return b.profit / normB - a.profit / normA;
  });

  let usedCost = 0;
  let usedAcres = 0;
  let usedWater = 0;
  const chosen = [];
  const remaining = [];

  for (const item of scored) {
    const fitsCost = usedCost + item.cost <= budget + 1e-9;
    const fitsLand = usedAcres + item.acres <= landAcres + 1e-9;
    const fitsWater = !waterBudgetMm || usedWater + item.waterMm <= waterBudgetMm + 1e-9;

    if (fitsCost && fitsLand && fitsWater) {
      chosen.push(item);
      usedCost += item.cost;
      usedAcres += item.acres;
      usedWater += item.waterMm;
    } else {
      remaining.push(item);
    }
  }

  // Local 1-swap improvement pass
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < chosen.length; i++) {
      for (let j = 0; j < remaining.length; j++) {
        const outItem = chosen[i];
        const inItem = remaining[j];
        if (inItem.profit <= outItem.profit) continue;

        const nextCost = usedCost - outItem.cost + inItem.cost;
        const nextAcres = usedAcres - outItem.acres + inItem.acres;
        const nextWater = usedWater - outItem.waterMm + inItem.waterMm;

        if (
          nextCost <= budget + 1e-9 &&
          nextAcres <= landAcres + 1e-9 &&
          (!waterBudgetMm || nextWater <= waterBudgetMm + 1e-9)
        ) {
          chosen[i] = inItem;
          remaining[j] = outItem;
          usedCost = nextCost;
          usedAcres = nextAcres;
          usedWater = nextWater;
          improved = true;
          break;
        }
      }
      if (improved) break;
    }
  }

  return summarizeSelection(chosen);
}

export function runCropOptimization(crops, params) {
  const {
    season = 'Rabi',
    constraintType = 'budget',
    budget = 60000,
    landAcres = 4,
    waterBudgetMm = null,
    parcelSizeAcres = 1,
    allowSplitPlots = true,
    selectedSlugs = [],
  } = params;

  let eligibleCrops = crops.filter((c) => c.seasons.includes(season));
  if (selectedSlugs.length > 0) {
    const filtered = eligibleCrops.filter((c) => selectedSlugs.includes(c.slug));
    if (filtered.length > 0) eligibleCrops = filtered;
  }

  const items = buildCandidateParcels(eligibleCrops, {
    parcelSizeAcres,
    maxLandAcres: landAcres,
    allowSplitPlots,
  });

  const singleResource = constraintType === 'land' ? 'land' : 'budget';
  const singleCapacity = singleResource === 'land' ? landAcres : budget;

  const greedyResult = solveGreedySingleResource(items, {
    resource: singleResource,
    capacity: singleCapacity,
  });

  const knapsackResult = solveKnapsackDPSingleResource(items, {
    resource: singleResource,
    capacity: singleCapacity,
  });

  const multiResult =
    constraintType === 'multi_heuristic'
      ? solveMultiConstraintHeuristic(items, { budget, landAcres, waterBudgetMm })
      : null;

  const primaryResult = constraintType === 'multi_heuristic' ? multiResult : knapsackResult;

  const assumptions = [
    `Parcel unit size is ${parcelSizeAcres} acre(s); up to 4 parcel lots per crop are evaluated to preserve crop diversity.`,
    'Expected net profit uses midpoint reference yields and reference mandi/MSP prices; weather, pest loss, and price shifts are not stochastic.',
    constraintType === 'multi_heuristic'
      ? 'Multi-constraint mode uses a normalized greedy + local 1-swap heuristic (not guaranteed globally optimal across all 3 simultaneous constraints).'
      : `0/1 Knapsack DP guarantees optimality ONLY for the single selected constraint (${singleResource} ≤ ${
          singleResource === 'budget' ? `₹${budget.toLocaleString('en-IN')}` : `${landAcres} acres`
        }) under discrete parcel quantization (step: ${knapsackResult.dpScaleUnit}). It ignores crop rotation and multi-resource coupling unless Multi-Constraint Heuristic mode is selected.`,
  ];

  return {
    season,
    constraintType,
    constraints: {
      budget,
      landAcres,
      waterBudgetMm,
      parcelSizeAcres,
    },
    recommendedAlgorithm: constraintType === 'multi_heuristic' ? 'multi_heuristic' : 'knapsack_dp',
    primaryPlan: primaryResult,
    comparison: {
      greedy: greedyResult,
      knapsackDP: knapsackResult,
      multiHeuristic: multiResult,
      profitGainOverGreedy: knapsackResult.estimates.totalProfit - greedyResult.estimates.totalProfit,
    },
    assumptions,
  };
}
