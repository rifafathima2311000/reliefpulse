# ReliefPulse

AI-powered disaster relief resource management system for governments, NGOs, relief centers, volunteers, and victims.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, served at `/api`)
- `pnpm --filter @workspace/reliefpulse run dev` — run the React frontend (port 20055, served at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + shadcn/ui + Recharts + React Query (Orval-generated hooks)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM (12 tables)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI source of truth (60+ endpoints)
- `lib/api-client-react/src/generated/api.ts` — Orval-generated React Query hooks
- `lib/api-zod/src/generated/` — Orval-generated Zod schemas
- `lib/db/src/schema/index.ts` — Drizzle ORM table definitions (12 tables)
- `artifacts/api-server/src/routes/` — Express route handlers (16 files)
- `artifacts/reliefpulse/src/pages/` — React page components
- `artifacts/reliefpulse/src/components/` — Shared UI components

## Architecture decisions

- Contract-first: OpenAPI spec drives both backend Zod validation and frontend React Query hooks via Orval codegen
- Auth is base64-encoded JSON token (demo-grade, not production JWT); password hashing is a custom djb2-style hash
- Routes are mounted at `/api` base path; frontend uses relative URLs via Vite proxy passthrough
- All 12 DB tables defined in a single shared `@workspace/db` lib used by both API server and seed scripts
- Recharts used for analytics; react-hook-form + Zod for all forms

## Product

Six user roles with role-gated dashboards:
- **Admin** — full system access, user management, reports
- **Authority** — disaster management, resource allocation oversight
- **NGO** — manage NGO profiles, volunteers, donations
- **Relief Center** — inventory management, occupancy tracking
- **Volunteer** — view assignments, update status
- **Victim** — submit relief requests, track status, AI chatbot

Modules: Disasters, Relief Centers, NGOs, Volunteers, Requests, Resources, Inventory, Donations, Missing Persons, Notifications, Analytics, AI Chatbot, Reports

## Demo Credentials (password: `admin123` for all)

| Role | Email |
|------|-------|
| Admin | admin@reliefpulse.gov.in |
| Authority | authority1@reliefpulse.gov.in |
| NGO | ngo1@drif.org |
| Relief Center | center1@reliefpulse.gov.in |
| Volunteer | volunteer1@reliefpulse.in |
| Victim | victim1@gmail.com |

## Seed Data Summary

- 20 disasters (floods, cyclones, earthquakes, landslides, drought, pandemic)
- 20 relief centers across India
- 15 NGOs
- 50 volunteers
- 100+ victim users
- 500 relief requests
- 500 donations (₹75 lakh total)
- 140 resources across centers
- Full inventory records
- 50 missing persons
- 200 notifications

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After schema changes, run `pnpm --filter @workspace/db run push` then restart the API server
- After OpenAPI spec changes, run codegen before using new hooks
- Password hash function: `hash_${Math.abs(djb2hash)}_${password.length}` — seeded users use `admin123`
- The `requests` endpoint returns `{ data: [...], total, page, limit }` (paginated envelope)
- Analytics endpoints: `/api/analytics/dashboard`, `/api/analytics/requests-by-type`, etc. (NOT `/summary`)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
