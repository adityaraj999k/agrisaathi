/**
 * Module B — Transparent Crop Recommendation & Planning Service
 */

const WATER_MAP = {
  rainfed: ['low'],
  limited_irrigation: ['low', 'medium'],
  canal: ['low', 'medium', 'high'],
  tubewell: ['low', 'medium', 'high'],
  drip: ['low', 'medium'],
};

export function sumCostPerAcre(costObj) {
  return (
    (costObj.seed || 0) +
    (costObj.fertilizer || 0) +
    (costObj.labor || 0) +
    (costObj.irrigation || 0) +
    (costObj.machinery || 0) +
    (costObj.other || 0)
  );
}

export function recommendCrops(catalog, inputs) {
  const {
    region = '',
    season = 'Kharif',
    plotSizeAcres = 2,
    soilType,
    pH = null,
    N = null,
    P = null,
    K = null,
    water = 'limited_irrigation',
    budget = null,
    preferredCrops = [],
    riskTolerance = 'medium',
  } = inputs;

  const missingInputs = [];
  if (!soilType) missingInputs.push('soilType');
  if (pH === null || pH === undefined) missingInputs.push('soil pH');
  if (N === null || N === undefined) missingInputs.push('Nitrogen (N)');
  if (P === null || P === undefined) missingInputs.push('Phosphorus (P)');
  if (K === null || K === undefined) missingInputs.push('Potassium (K)');
  if (!budget) missingInputs.push('budget');
  if (!region) missingInputs.push('region');

  const allowedWaterNeeds = WATER_MAP[water] || ['low', 'medium'];
  const preferredLower = preferredCrops.map((c) => c.toLowerCase());

  const seasonCrops = catalog.filter((crop) => crop.seasons.includes(season));

  const scored = seasonCrops.map((crop) => {
    let score = 40; // Base score for matching the requested season
    const reasons = [`Matches ${season} growing season`];
    const cautions = [];

    // Soil type check
    if (soilType) {
      if (crop.soilTypes.includes(soilType)) {
        score += 18;
        reasons.push(`Suited for ${soilType} soil`);
      } else {
        score -= 12;
        cautions.push(`${soilType} soil is non-ideal (prefers ${crop.soilTypes.join(', ')})`);
      }
    }

    // pH check
    if (pH !== null && pH !== undefined) {
      if (pH >= crop.pHRange.min && pH <= crop.pHRange.max) {
        score += 12;
        reasons.push(`Soil pH ${pH} within ideal ${crop.pHRange.min}–${crop.pHRange.max}`);
      } else {
        score -= 15;
        cautions.push(`pH ${pH} outside optimal ${crop.pHRange.min}–${crop.pHRange.max}`);
      }
    }

    // Water availability check
    if (allowedWaterNeeds.includes(crop.waterRequirement)) {
      score += 14;
      reasons.push(`Water demand (${crop.waterRequirement}, ~${crop.waterMm} mm) fits ${water.replace('_', ' ')}`);
    } else {
      score -= 22;
      cautions.push(`High water demand (${crop.waterMm} mm) exceeds ${water.replace('_', ' ')} availability`);
    }

    // Region check
    if (region) {
      const regMatch = crop.regions.some((r) => r.toLowerCase().includes(region.toLowerCase()) || region.toLowerCase().includes(r.toLowerCase()));
      if (regMatch) {
        score += 8;
        reasons.push(`Established agro-climatic record in ${region}`);
      } else {
        cautions.push(`Not a primary reference region for ${region}; verify local KVK variety`);
      }
    }

    // Economics
    const costPerAcre = sumCostPerAcre(crop.costAssumptionsPerAcre);
    const totalEstimatedCost = Math.round(costPerAcre * plotSizeAcres);
    const midYield = (crop.expectedYieldQuintalsPerAcre.min + crop.expectedYieldQuintalsPerAcre.max) / 2;
    const minRev = Math.round(crop.expectedYieldQuintalsPerAcre.min * crop.referencePricePerQuintal * plotSizeAcres);
    const maxRev = Math.round(crop.expectedYieldQuintalsPerAcre.max * crop.referencePricePerQuintal * plotSizeAcres);
    const expectedRevenue = Math.round(midYield * crop.referencePricePerQuintal * plotSizeAcres);
    const expectedNetProfit = expectedRevenue - totalEstimatedCost;

    if (budget && budget > 0) {
      if (totalEstimatedCost <= budget) {
        score += 10;
        reasons.push(`Estimated input cost (₹${totalEstimatedCost.toLocaleString('en-IN')}) fits budget`);
      } else {
        score -= 18;
        cautions.push(`Estimated cost (₹${totalEstimatedCost.toLocaleString('en-IN')}) exceeds budget (₹${budget.toLocaleString('en-IN')})`);
      }
    }

    // Risk tolerance
    if (riskTolerance === 'low' && crop.riskLevel === 'high') {
      score -= 12;
      cautions.push('Higher market/input risk than selected low-risk tolerance');
    } else if (riskTolerance === crop.riskLevel || (riskTolerance === 'high' && crop.riskLevel !== 'low')) {
      score += 4;
    }

    // Preferred crop bonus
    if (preferredLower.some((p) => crop.name.toLowerCase().includes(p) || crop.slug.includes(p))) {
      score += 8;
      reasons.push('Matches farmer preferred crop selection');
    }

    // Nutrient note when NPK missing or low
    if (N !== null && N < 200 && crop.category === 'pulse') {
      score += 5;
      reasons.push('Pulse crop helps fix nitrogen in low-N soil');
    }

    const clampedScore = Math.max(5, Math.min(99, Math.round(score)));
    const suitabilityBand = clampedScore >= 75 ? 'High' : clampedScore >= 52 ? 'Moderate' : 'Low';

    return {
      cropId: crop._id,
      slug: crop.slug,
      name: crop.name,
      localNames: crop.localNames,
      category: crop.category,
      suitabilityScore: clampedScore,
      suitabilityBand,
      reasons,
      cautions,
      durationDays: crop.durationDays,
      waterRequirement: crop.waterRequirement,
      waterMm: crop.waterMm,
      riskLevel: crop.riskLevel,
      estimatesForPlot: {
        plotSizeAcres,
        costPerAcre,
        totalEstimatedCost,
        costBreakdownPerAcre: crop.costAssumptionsPerAcre,
        yieldRangeQuintals: {
          min: +(crop.expectedYieldQuintalsPerAcre.min * plotSizeAcres).toFixed(1),
          max: +(crop.expectedYieldQuintalsPerAcre.max * plotSizeAcres).toFixed(1),
        },
        referencePricePerQuintal: crop.referencePricePerQuintal,
        revenueRange: { min: minRev, max: maxRev },
        expectedRevenue,
        expectedNetProfit,
      },
      marketNote: crop.marketNote,
      dataSource: crop.dataSource,
      sourceDate: crop.sourceDate,
    };
  });

  scored.sort((a, b) => b.suitabilityScore - a.suitabilityScore);

  return {
    season,
    plotSizeAcres,
    missingInputs,
    recommendations: scored,
    transparencyNote:
      'Suitability scores combine season match, soil/pH compatibility, water capacity, budget fit, and risk profile against curated reference data. Estimates are advisory ranges—not guaranteed yields or prices.',
  };
}
