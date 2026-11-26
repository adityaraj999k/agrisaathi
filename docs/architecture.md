# System Architecture

## Overview
```
[ React + Vite Client (:5173) ]
        │  REST / JSON / Multipart (JWT Bearer)
        ▼
[ Express API (:5000) ]
  ├── Routes & Zod Validators
  ├── Auth & Role/Ownership Middleware
  ├── Business Services (Advisor, Knapsack DP Optimizer, Soil Rules, Dashboard)
  ├── Mongoose Models ──► MongoDB (or Local Persistent Store when mongod is offline)
  └── Optional HTTP Proxy ──► [ Python FastAPI AI Service (:8000) ]
```

## Security & Data Boundaries
- Passwords hashed with `bcryptjs`; JWT signed with `JWT_SECRET`.
- Every private resource (`plots`, `cropPlans`, `soilRecords`, `diseaseChecks`) verifies `ownerId === req.user._id` (or `admin`).
- Marketplace order acceptance/rejection and rental booking approvals verify seller/owner identity.
- File uploads restrict MIME types (`image/jpeg`, `image/png`, `image/webp`) and max file size (5 MB).
- Weather and external mandi feeds are explicitly marked as unconfigured rather than fabricating live meteorological data.
