import { CROP_BASE_NPK_KG_HA, FERTILIZER_GRADES, SOIL_RATING_LIMITS_KG_HA } from '../data/fertilizerRulesData.js';

/**
 * Module D — Soil & Fertilizer Advisor Service
 * Uses ICAR standard soil fertility rating boundaries and crop-specific N/P/K uptake targets.
 */
export function generateSoilAdvice({ crop, soilType, pH, N, P, K, units = 'kg/ha' }) {
  // Convert ppm to approximate kg/ha for a 15 cm furrow slice (~2.24 million kg soil/ha)
  const conversionFactor = units === 'ppm' ? 2.24 : 1;
  const nKgHa = +(N * conversionFactor).toFixed(1);
  const pKgHa = +(P * conversionFactor).toFixed(1);
  const kKgHa = +(K * conversionFactor).toFixed(1);

  const classify = (val, limits) => {
    if (val < limits.lowMax) return 'Low';
    if (val <= limits.mediumMax) return 'Medium';
    return 'High';
  };

  const ratings = {
    N: classify(nKgHa, SOIL_RATING_LIMITS_KG_HA.N),
    P: classify(pKgHa, SOIL_RATING_LIMITS_KG_HA.P),
    K: classify(kKgHa, SOIL_RATING_LIMITS_KG_HA.K),
  };

  // Look up crop baseline
  const cropKey = Object.keys(CROP_BASE_NPK_KG_HA).find((key) => crop.toLowerCase().includes(key));
  const cropTarget = cropKey ? CROP_BASE_NPK_KG_HA[cropKey] : null;

  // pH assessment
  let phStatus = 'Neutral / Optimal';
  let phAdvice = 'Soil pH is within the general 6.0–7.5 availability window for most nutrients.';
  if (pH < 5.5) {
    phStatus = 'Strongly Acidic';
    phAdvice = 'Phosphorus fixation and aluminum toxicity risk increases below pH 5.5; consult local lab for agricultural lime requirement.';
  } else if (pH < 6.0) {
    phStatus = 'Slightly Acidic';
    phAdvice = 'Monitor micronutrient availability; organic compost helps buffer mild acidity.';
  } else if (pH > 8.2) {
    phStatus = 'Alkaline / Sodic Risk';
    phAdvice = 'High pH reduces Zinc, Iron, and Phosphorus availability. Consider soil gypsum testing via KVK before amendment.';
  } else if (pH > 7.6) {
    phStatus = 'Mildly Alkaline';
    phAdvice = 'Watch for zinc/iron deficiency in cereal crops; incorporate farmyard manure (FYM) or green manure.';
  }

  // ICAR general adjustment heuristic: Low -> +25% of base crop dose, Medium -> 100% base dose, High -> -25% base dose
  const multiplierFor = (rating) => (rating === 'Low' ? 1.25 : rating === 'Medium' ? 1.0 : 0.75);

  const nutrientGaps = ['N', 'P', 'K'].map((nutrient) => {
    const currentKgHa = nutrient === 'N' ? nKgHa : nutrient === 'P' ? pKgHa : kKgHa;
    const rating = ratings[nutrient];
    const baseTarget = cropTarget ? cropTarget[nutrient] : null;
    const suggestedNutrientKgHa = baseTarget !== null ? Math.round(baseTarget * multiplierFor(rating)) : null;

    return {
      nutrient,
      measuredValue: nutrient === 'N' ? N : nutrient === 'P' ? P : K,
      inputUnit: units,
      normalizedKgHa: currentKgHa,
      rating,
      baseCropRequirementKgHa: baseTarget,
      adjustedTargetKgHa: suggestedNutrientKgHa,
      statusMessage:
        rating === 'Low'
          ? `Below standard ICAR threshold (${SOIL_RATING_LIMITS_KG_HA[nutrient].lowMax} kg/ha); crop likely needs supplemented ${nutrient}.`
          : rating === 'Medium'
          ? `Within medium fertility band; apply standard maintenance dose if crop data supports it.`
          : `High soil reserve; avoid over-application to reduce cost and leaching.`,
    };
  });

  const fertilizerGuidance = [];
  if (cropTarget) {
    const nNeed = Math.round(cropTarget.N * multiplierFor(ratings.N));
    const pNeed = Math.round(cropTarget.P * multiplierFor(ratings.P));
    const kNeed = Math.round(cropTarget.K * multiplierFor(ratings.K));

    // Convert nutrient kg/ha to approximate commercial product kg/acre (1 ha = 2.471 acres)
    const haToAcre = 1 / 2.471;
    const dapKgHa = pNeed > 0 ? Math.round(pNeed / FERTILIZER_GRADES.dap.pctP) : 0;
    const nFromDap = Math.round(dapKgHa * FERTILIZER_GRADES.dap.pctN);
    const remainingN = Math.max(0, nNeed - nFromDap);
    const ureaKgHa = remainingN > 0 ? Math.round(remainingN / FERTILIZER_GRADES.urea.pct) : 0;
    const mopKgHa = kNeed > 0 ? Math.round(kNeed / FERTILIZER_GRADES.mop.pct) : 0;

    if (dapKgHa > 0) {
      fertilizerGuidance.push({
        product: FERTILIZER_GRADES.dap.name,
        nutrientFocus: 'Phosphorus + Starter Nitrogen',
        approxKgPerHectare: dapKgHa,
        approxKgPerAcre: Math.round(dapKgHa * haToAcre),
        timing: 'Basal application at sowing/transplanting.',
      });
    }
    if (ureaKgHa > 0) {
      fertilizerGuidance.push({
        product: FERTILIZER_GRADES.urea.name,
        nutrientFocus: 'Nitrogen',
        approxKgPerHectare: ureaKgHa,
        approxKgPerAcre: Math.round(ureaKgHa * haToAcre),
        timing: 'Split in 2–3 doses (basal + active vegetative/tillering stages) to reduce volatilization.',
      });
    }
    if (mopKgHa > 0) {
      fertilizerGuidance.push({
        product: FERTILIZER_GRADES.mop.name,
        nutrientFocus: 'Potassium',
        approxKgPerHectare: mopKgHa,
        approxKgPerAcre: Math.round(mopKgHa * haToAcre),
        timing: 'Basal dose at sowing.',
      });
    }
  } else {
    fertilizerGuidance.push({
      product: 'Crop-specific dose not in verified table',
      nutrientFocus: 'General Organic + Soil Lab Review',
      approxKgPerHectare: null,
      approxKgPerAcre: null,
      timing: `No verified ICAR reference target found for "${crop}". Show your N/P/K report to a local agronomist before purchasing chemical fertilizers.`,
    });
  }

  const uncertaintyNotes = [
    units === 'ppm' ? 'Input ppm values were converted to kg/ha using standard 2.24 plough-layer factor (approximate for 15 cm depth).' : 'Assumes standard 15 cm plough-layer lab extraction.',
    `Soil texture (${soilType}) affects leaching and split-dose timing; sandy soils lose nitrogen faster than clay/alluvial soils.`,
    'Organic carbon, micronutrients (Zn, B, Fe), and previous legume residue are not captured in basic N/P/K inputs.',
  ];

  const overallStatus =
    ratings.N === 'Low' || ratings.P === 'Low' || ratings.K === 'Low' || pH < 5.5 || pH > 8.2
      ? 'Needs Targeted Nutrient / pH Attention'
      : 'Balanced / Maintenance Ready';

  return {
    overallStatus,
    pHAssessment: { pH, status: phStatus, advice: phAdvice, idealRange: cropTarget?.idealPH || [6.0, 7.5] },
    nutrientGaps,
    fertilizerGuidance,
    referenceRanges: SOIL_RATING_LIMITS_KG_HA,
    uncertaintyNotes,
    safetyDisclaimer:
      'Advisory Only: Fertilizer estimates depend on crop variety, actual soil-test methodology, moisture, local practice, and commercial product concentration. AgriSaathi is not a substitute for a certified soil-testing lab or agricultural extension officer.',
  };
}
