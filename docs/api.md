# AgriSaathi REST API Reference

Base URL: `/api`

## Auth
- `POST /api/auth/register` — Register user (`farmer`, `buyer`, `equipment_owner`)
- `POST /api/auth/login` — Login with email or phone + password
- `GET /api/auth/me` — Current user profile (auth required)
- `PATCH /api/auth/me` — Update profile & language preference

## Plots (Farmer / Admin)
- `GET /api/plots` (`?archived=true`)
- `POST /api/plots`
- `GET /api/plots/:id`
- `PUT /api/plots/:id`
- `DELETE /api/plots/:id`

## Crop Advisor & Optimization
- `GET /api/crops/catalog` (`?season=Rabi`)
- `POST /api/crops/recommend` — Transparent suitability scoring & missing-input flags
- `POST /api/plans/optimize` — Runs Greedy baseline, 0/1 Knapsack DP, and optional Multi-Constraint Heuristic
- `GET /api/plans`, `POST /api/plans`, `GET /api/plans/:id`, `DELETE /api/plans/:id`

## Soil & Disease Screening (Farmer / Admin)
- `POST /api/soil/advice` — Nutrient gap analysis & optional save
- `GET /api/soil/records`, `DELETE /api/soil/records/:id`
- `POST /api/disease/check` — Multipart upload (`image`, `cropHint`, `plotId`, `consentStored`)
- `GET /api/disease/history`, `DELETE /api/disease/:id`

## Marketplace, Rentals, Reviews & Dashboard
- `GET/POST /api/listings`, `GET/PUT/DELETE /api/listings/:id`
- `GET/POST /api/orders`, `PATCH /api/orders/:id/status`
- `GET/POST /api/equipment`, `PUT/DELETE /api/equipment/:id`
- `GET/POST /api/rentals`, `PATCH /api/rentals/:id/status`
- `GET/POST /api/reviews`
- `GET /api/dashboard/summary`, `GET /api/dashboard/report`
- `GET /api/admin/overview`, `PATCH /api/admin/listings/:id/moderate`, `PATCH /api/admin/users/:id/toggle`
