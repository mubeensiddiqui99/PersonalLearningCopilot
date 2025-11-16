# Architecture Overview

## Modules

1. **Next.js App (`apps/web`)**
   - App Router + Tailwind.
   - NextAuth for auth UX, dashboards, note editor, RAG chat.
2. **NestJS API (`apps/api`)**
   - Modules for Auth, Users, Notes, Study Plans, Embeddings, RAG, Files.
   - Prisma + Postgres (Neon/Supabase) + `pgvector`.
   - Handles Gemini calls, ingestion workers, webhooks.
3. **Shared Packages**
   - `packages/shared`: DTOs, zod schemas, prompt templates, API clients.
   - `packages/config`: ESLint / tsconfig / prettier / tailwind presets.
   - `packages/scripts`: ingestion + evaluation CLI utilities.

## Infra (free tiers)

- **Database**: Neon or Supabase Postgres with `pgvector`.
- **Storage**: Supabase Storage or Cloudflare R2.
- **Auth**: NextAuth (frontend) + Nest JWT + DB sessions.
- **LLM**: Gemini API (text + embeddings).
- **Deploy**: Vercel (Next) + Render/Railway/Fly (Nest).

## RAG Flow

1. User uploads notes/files → stored and queued.
2. Worker extracts text (pdf-parse), chunks (200-500 tokens), metadata.
3. Generate embeddings via Gemini (or backup embedder) → store vectors in Postgres.
4. Query hits `/rag/query` → similarity search + optional rerank → prompt assembly.
5. Gemini response returns answer + citations, stored for analytics.

## Roadmap (next)

1. Wire pnpm workspace scripts, shared configs, lint/test setup.
2. Integrate Prisma + DB migrations.
3. Implement auth flows (NextAuth + Nest JWT).
4. Add ingestion + embeddings pipeline.
5. Build RAG query endpoint + UI chat, metrics + analytics dashboards.
