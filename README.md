# UTKARSHA UI

Frontend for **UTKARSHA** — Community Development & Program Management System.

## Stack

- React + TypeScript + Vite
- Tailwind CSS + Shadcn UI
- React Router DOM
- TanStack Query + Axios
- React Hook Form + Zod
- Recharts + Lucide React

## Getting started

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` when APIs are connected.

## Development notes

- Phase 11.1 provides layout, design system and dashboard UI previews with mock data.
- A **Dev role** selector appears only in development builds (`import.meta.env.DEV`) so ADMIN / YOGA_TEACHER / TEACHER layouts can be previewed.
- Authentication and API workflows are intentionally deferred.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Typecheck and production build |
| `npm run lint` | Run oxlint |
| `npm run preview` | Preview production build |
