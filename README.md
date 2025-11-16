## Personal Learning Copilot

Full-stack monorepo (pnpm workspace) showcasing a RAG-powered study assistant:

- `apps/web`: Next.js UI (App Router, Tailwind) for dashboards, editor, RAG chat.
- `apps/api`: NestJS backend for auth, notes, embeddings, Gemini orchestration.
- `packages/shared`: Reusable TS types, schema validators, prompt templates.
- `packages/config`: Shared ESLint/tsconfig/prettier/tailwind configs.
- `packages/scripts`: CLI utilities (seed data, ingestion helpers, eval jobs).

### Getting Started

```bash
pnpm install
pnpm dev:web    # Next.js app on http://localhost:3000
pnpm dev:api    # NestJS API on http://localhost:3001
pnpm prisma:generate   # generates Prisma Client for the API
pnpm prisma:migrate    # run dev migrations once DATABASE_URL is configured
```

Workspace tooling:

- `pnpm lint`, `pnpm test`, `pnpm build` run recursively across apps/packages.
- Config presets live under `packages/config`; reference them from each app/package.
- Shared DTOs/utilities live under `packages/shared` and can be imported via `@plc/shared`.
- Environment variables live in `.env.example`. Copy to `.env` before running apps (API reads `DATABASE_URL`, `JWT_SECRET`, etc.).

Supporting services (all free tiers):

1. Neon or Supabase PostgreSQL + `pgvector` for relational data + embeddings.
2. Supabase Storage for file uploads.
3. Vercel deploy for Next.js, Render/Railway/Fly for NestJS.
4. Gemini API for LLM responses + embeddings.


### Quickstart (current stack)

- Copy `.env.example` to `.env` (root) and `.env.local` (web). Set `DATABASE_URL`, `JWT_SECRET`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_API_URL`, and `GEMINI_API_KEY`.
- Run `pnpm dev:api` then `pnpm dev:web`. API listens on `:3001`, web on `:3000`.
- In the UI: register/login, ingest text or PDF on `/ingest`, then ask questions on `/chat`. Answers include cited chunks when matches are found.
5. Add study planner, analytics, evaluations, docs, and tests.

This doc will grow with setup instructions, architecture diagrams, and deployment notes as the project evolves.
