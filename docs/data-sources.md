# Agronomic Data Sources & Modeling Assumptions

## Crop Catalog (`server/src/data/cropCatalogData.js`)
- Cost of cultivation per acre, duration, water depth (mm), and yield ranges are curated reference estimates modeled on ICAR / CACP / State Agricultural University Package of Practices baselines (labeled as **Demo Reference Data**).
- Reference prices reflect indicative MSP / mandi benchmarks and must not be treated as live market quotes.

## Soil Fertility Rules (`server/src/data/fertilizerRulesData.js`)
- Nitrogen (`<280 / 280–560 / >560 kg/ha`), Olsen-P (`<10 / 10–25 / >25 kg/ha`), and Potassium (`<110 / 110–280 / >280 kg/ha`) follow standard ICAR fertility rating boundaries.
- `ppm` inputs are converted to `kg/ha` using the standard 15 cm furrow-slice factor (`× 2.24`).

## Optimization Assumptions (`server/src/services/optimizerService.js`)
- **0/1 Knapsack DP** guarantees exact optimality *only* for the chosen single-resource constraint (`budget` OR `land`) under discrete parcel quantization.
- **Multi-Constraint Heuristic** approximates simultaneous budget, land, and water constraints using normalized efficiency ranking + 1-swap improvement and does not claim global mathematical optimality.
