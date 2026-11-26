/**
 * Reference soil fertility thresholds & crop nutrient recommendations
 * based on ICAR Soil Test Crop Response (STCR) & Handbook of Agriculture standard rating limits.
 * Units: Available N, P, K in kg/ha.
 */
export const SOIL_RATING_LIMITS_KG_HA = {
  N: { lowMax: 280, mediumMax: 560, unit: 'kg/ha', source: 'ICAR Standard Soil Fertility Rating (Low <280, Med 280-560, High >560 kg/ha)' },
  P: { lowMax: 10, mediumMax: 25, unit: 'kg/ha', source: 'Olsen-P ICAR Rating (Low <10, Med 10-25, High >25 kg/ha)' },
  K: { lowMax: 110, mediumMax: 280, unit: 'kg/ha', source: 'Ammonium Acetate-K ICAR Rating (Low <110, Med 110-280, High >280 kg/ha)' },
};

export const CROP_BASE_NPK_KG_HA = {
  wheat: { N: 120, P: 60, K: 40, idealPH: [6.0, 7.8] },
  paddy: { N: 100, P: 30, K: 30, idealPH: [5.5, 7.5] },
  rice: { N: 100, P: 30, K: 30, idealPH: [5.5, 7.5] },
  maize: { N: 120, P: 60, K: 40, idealPH: [5.8, 7.5] },
  mustard: { N: 80, P: 40, K: 20, idealPH: [6.0, 8.0] },
  chickpea: { N: 20, P: 40, K: 20, idealPH: [6.0, 8.0] },
  cotton: { N: 105, P: 30, K: 30, idealPH: [6.0, 8.2] },
  moong: { N: 15, P: 40, K: 0, idealPH: [6.2, 7.8] },
  potato: { N: 150, P: 60, K: 100, idealPH: [5.5, 6.8] },
  soybean: { N: 25, P: 60, K: 30, idealPH: [6.0, 7.5] },
  sugarcane: { N: 150, P: 60, K: 60, idealPH: [6.0, 7.8] },
};

// Standard fertilizer nutrient concentration (% by weight) for conversion guidance
export const FERTILIZER_GRADES = {
  urea: { name: 'Urea (46% N)', nutrient: 'N', pct: 0.46 },
  dap: { name: 'DAP (18% N, 46% P2O5)', nutrient: 'P', pctP: 0.46, pctN: 0.18 },
  ssp: { name: 'Single Super Phosphate (16% P2O5)', nutrient: 'P', pct: 0.16 },
  mop: { name: 'Muriate of Potash / MOP (60% K2O)', nutrient: 'K', pct: 0.6 },
};
