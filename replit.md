# SlideSmith

AI-powered PowerPoint generator. Users sign up, describe a topic, paste supporting data, pick a template, and download a ready PPTX.

## Stack

- **Frontend** (`artifacts/slidesmith`): React + Vite + TanStack Query + wouter + Tailwind + Clerk Auth (themed)
- **Backend** (`artifacts/api-server`): Express 5, Drizzle ORM, Postgres, OpenAI (gpt-5.4 via Replit AI Integrations), pptxgenjs
- **Auth**: Clerk (managed integration). Frontend uses `@clerk/react`; backend uses `@clerk/express` with the proxy middleware pattern.
- **Database**: Postgres via `DATABASE_URL`. Schema in `lib/db/src/schema/presentations.ts` (`presentations`, `slides`).
- **API contract**: `lib/api-spec/openapi.yaml` -> generated React Query hooks in `@workspace/api-client-react` and Zod schemas in `@workspace/api-zod`.

## Endpoints (all under `/api`)

- `GET /templates` — public, returns hardcoded template list
- `GET /presentations` — list current user's decks
- `POST /presentations` — generate a new deck via OpenAI
- `GET /presentations/recent` — last 6 decks
- `GET /presentations/:id` — deck detail with slides
- `DELETE /presentations/:id`
- `POST /presentations/:id/regenerate`
- `GET /presentations/:id/download` — streams binary `.pptx` (NOT in OpenAPI; consumed via plain `<a href download>`)
- `GET /me/stats`

## Templates

Hardcoded in `artifacts/api-server/src/lib/templates.ts`. Six Canva-inspired palettes: Midnight Pulse, Ivory Editorial, Boardroom Blue, Sunrise Gradient, Studio Mono, Verdant Pitch.

## Slide layouts

`title`, `section`, `content`, `bullets`, `two-column`, `quote`, `conclusion` — each rendered both in the browser preview and in the generated PPTX.

## Key files

- `artifacts/api-server/src/app.ts` — Express app with Clerk middleware
- `artifacts/api-server/src/routes/presentations.ts` — main API
- `artifacts/api-server/src/lib/ai.ts` — OpenAI deck generation
- `artifacts/api-server/src/lib/pptx.ts` — pptxgenjs renderer
- `artifacts/slidesmith/src/App.tsx` — Clerk + routing setup
- `artifacts/slidesmith/src/pages/*` — Home, Dashboard, Create, Presentations, PresentationDetail
- `lib/api-spec/openapi.yaml` — API contract source of truth

## Secrets in use

- `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`
- `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY`
- `DATABASE_URL`
- `SESSION_SECRET`
