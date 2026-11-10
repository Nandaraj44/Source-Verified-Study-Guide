# Margin — Source-Verified Study Guide

Margin turns lecture transcripts and notes into source-linked draft flashcards and short-answer quizzes, with human approval required before study.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/study-guide run dev` — frontend (use the managed workflow for injected port and base path)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/study-guide` — React app
- `artifacts/api-server/src/routes/study.ts` — workspace, source, generation and review API
- `artifacts/api-server/src/lib/study-ai.ts` — source-grounded AI draft generation
- `lib/api-spec/openapi.yaml` — API source of truth
- `lib/db/src/schema/study-workspaces.ts` — PostgreSQL persistence

## Architecture decisions

- This is a personal study tool, not a shared classroom workspace. Anonymous browser sessions keep separate persisted workspaces; no login or cross-device recovery is promised.
- AI may draft, but must never determine verification status. An exact source quote proves provenance, not factual truth; users still review the answer.
- Short-answer quizzes use reveal-and-self-check rather than an AI score, to avoid implying unreviewed model judgments are verified.

## Product

- Paste notes or import plain text, generate key-concept study items, compare each draft to its source, edit/reject/approve, and practice approved items.
- Initial sample lecture material and drafts are explicitly examples; none are pre-approved.

## User preferences

- Keep the user in control: show the source beside output, require approval or edits, and save only verified information into the study set.

## Gotchas

- After OpenAPI changes run codegen before using generated hooks.
- Run database schema push only in development; publishing handles managed production schema.
- Clearing the browser cookie loses access to its anonymous workspace.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
