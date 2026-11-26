import { describe, it, expect } from 'vitest';
import {
  buildCandidateParcels,
  runCropOptimization,
  solveGreedySingleResource,
  solveKnapsackDPSingleResource,
} from '../src/services/optimizerService.js';

// Classic knapsack counter-example:
// Capacity = 10,000.
// Item A: cost 6,000, profit 7,200 (ratio = 1.20)
// Item B: cost 5,000, profit 5,500 (ratio = 1.10)
// Item C: cost 5,000, profit 5,500 (ratio = 1.10)
// Greedy picks A (profit 7,200). 0/1 Knapsack DP picks B + C (profit 11,000)!
describe('Crop Optimizer Service (Greedy vs 0/1 Knapsack DP)', () => {
  it('finds higher-profit combination via 0/1 Knapsack DP when Greedy is suboptimal', () => {
    const mockItems = [
      { itemId: 'A#1', cropId: 'a', slug: 'crop-a', cropName: 'Crop A', acres: 1, cost: 6000, revenue: 13200, profit: 7200, waterMm: 300 },
      { itemId: 'B#1', cropId: 'b', slug: 'crop-b', cropName: 'Crop B', acres: 1, cost: 5000, revenue: 10500, profit: 5500, waterMm: 300 },
      { itemId: 'C#1', cropId: 'c', slug: 'crop-c', cropName: 'Crop C', acres: 1, cost: 5000, revenue: 10500, profit: 5500, waterMm: 300 },
    ];

    const greedy = solveGreedySingleResource(mockItems, { resource: 'budget', capacity: 10000 });
    const dp = solveKnapsackDPSingleResource(mockItems, { resource: 'budget', capacity: 10000 });

    expect(greedy.estimates.totalProfit).toBe(7200);
    expect(dp.estimates.totalProfit).toBe(11000);
    expect(dp.estimates.totalCost).toBeLessThanOrEqual(10000);
  });

  it('respects budget and land constraints across full optimization pipeline', () => {
    const sampleCatalog = [
      {
        _id: '1',
        slug: 'wheat',
        name: 'Wheat',
        seasons: ['Rabi'],
        waterMm: 450,
        costAssumptionsPerAcre: { seed: 2000, fertilizer: 3000, labor: 5000, irrigation: 2000, machinery: 3000, other: 1000 },
        expectedYieldQuintalsPerAcre: { min: 18, max: 22 },
        referencePricePerQuintal: 2275,
      },
      {
        _id: '2',
        slug: 'mustard',
        name: 'Mustard',
        seasons: ['Rabi'],
        waterMm: 260,
        costAssumptionsPerAcre: { seed: 1000, fertilizer: 2000, labor: 3000, irrigation: 1000, machinery: 2000, other: 1000 },
        expectedYieldQuintalsPerAcre: { min: 8, max: 10 },
        referencePricePerQuintal: 5650,
      },
    ];

    const parcels = buildCandidateParcels(sampleCatalog, { parcelSizeAcres: 1, maxLandAcres: 3 });
    expect(parcels.length).toBeGreaterThan(0);

    const res = runCropOptimization(sampleCatalog, {
      season: 'Rabi',
      constraintType: 'multi_heuristic',
      budget: 35000,
      landAcres: 3,
      waterBudgetMm: 1000,
      parcelSizeAcres: 1,
    });

    expect(res.primaryPlan.estimates.totalCost).toBeLessThanOrEqual(35000);
    expect(res.primaryPlan.estimates.usedAcres).toBeLessThanOrEqual(3);
    expect(res.primaryPlan.estimates.usedWaterMm).toBeLessThanOrEqual(1000);
    expect(res.assumptions.length).toBeGreaterThan(0);
  });
});
