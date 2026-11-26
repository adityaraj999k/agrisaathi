# AgriSaathi — Smart Agriculture Decision Support & Marketplace Platform

**AgriSaathi** is a modular, multilingual (English, हिन्दी, ਪੰਜਾਬੀ) full-stack web application built for Indian farmers, produce buyers, farm equipment owners, and platform administrators.

## Implemented Modules

- **Module A — Farmer Profile & Farm Plot Management**: JWT authentication, role-based access control (`farmer`, `buyer`, `equipment_owner`, `admin`), privacy-aware location sharing, and multi-plot CRUD (acre/hectare units, soil type, pH, N/P/K, irrigation, season, archive/restore).
- **Module B — Explainable Crop Recommendation & Planning**: Filters a curated crop catalog by season, soil type, pH, water availability, budget, and risk tolerance; flags missing inputs; shows transparent suitability reasons, yield/cost estimates, side-by-side comparison, and JSON export.
- **Module C — Crop Profit & Resource Optimization (Algorithm Module)**: Interactive per-acre profit calculator plus **Greedy Baseline** vs **0/1 Knapsack Dynamic Programming** (single resource: budget or land) and a **Multi-Constraint Heuristic** (budget + land + water), with explicit model scope assumptions.
- **Module D — Soil & Fertilizer Advisor**: ICAR-referenced N/P/K fertility rating (`kg/ha` or `ppm` with documented 2.24 conversion factor), pH assessment, nutrient gap report, safety disclaimers, and historical soil test tracking per plot.
- **Module E — AI Crop Disease Screening**: Upload leaf images (JPEG/PNG/WEBP up to 5 MB) with preview, storage consent toggle, optional Python FastAPI microservice integration (`ai-service/`), confidence-aware low-confidence fallback, cautious educational next steps (no unsafe pesticide dosing), and deletion controls.
- **Module F — Farmer-to-Buyer Marketplace**: Produce listings with search/filter/sort, buyer enquiries/offers, seller accept/reject/complete/cancel workflow with stock tracking, and post-completion reviews.
- **Module G — Farm Equipment Rental**: Machinery catalog, search/filter by category/location/rate, rental booking requests with automatic overlapping-date conflict prevention (`409 Conflict`), owner approvals, and post-rental reviews.
- **Module H — Agriculture Decision Support Dashboard**: Unified KPIs, Recharts financial & soil nutrient trend charts, contextual DB-driven alerts, transparent weather-feed status notice, and Print/PDF + JSON report export.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Recharts, Lucide React
- **Backend**: Node.js, Express, Mongoose (MongoDB + automatic zero-config local persistent fallback in `.local-db/` when `mongod` is not running locally), Zod validation, `bcryptjs`, `jsonwebtoken`, `helmet`, `express-rate-limit`, `multer`
- **AI Microservice (Optional)**: Python + FastAPI + Pillow + NumPy (`ai-service/`)
- **Testing**: Vitest + Supertest (`server/tests/`)

## Quick Start

### 1. Environment Setup
Copy `.env.example` to `.env` if you want custom ports, MongoDB URI, or secrets:
```bash
cp .env.example .env
```

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Start Backend & Frontend
```bash
# Single command: starts both Express API (:5000) and React UI (:5173)
npm run dev
```
Or start them in separate terminals:
```bash
# Terminal 1: Express API (http://localhost:5000) — auto-seeds demo data on first run
npm run dev:server

# Terminal 2: React + Vite UI (http://localhost:5173)
npm run dev:client
```

### 4. Optional Python Disease Screening Service
```bash
cd ai-service
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
> When the Python service is offline, the Express backend automatically uses a clearly labeled `fallback_screening` mode so the UI remains runnable for demos.

## Demo Accounts (Password: `Demo@1234`)
- **Farmer**: `farmer@agrisaathi.in`
- **Buyer / Mandi**: `buyer@agrisaathi.in`
- **Equipment Owner**: `owner@agrisaathi.in`
- **Administrator**: `admin@agrisaathi.in`

## Running Tests & Production Build
```bash
# Run unit & Supertest integration tests
npm test

# Build production React bundle
npm run build
```
