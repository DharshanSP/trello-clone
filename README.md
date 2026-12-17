# Trello Clone (Simplified) — Feature-Sliced Design

A simplified Trello clone with boards, lists (columns) and cards (tasks), drag & drop, search & filter, email/password authentication, and PostgreSQL persistence via Supabase. The frontend is structured using **Feature-Sliced Design (FSD)**.

- **Live URL:** <https://trello-clone-swart-seven.vercel.app>
- **Repository:** <https://github.com/DharshanSP/trello-clone>
- **Prompt history:** [`PROMPT_HISTORY.txt`](./PROMPT_HISTORY.txt)

---

## Features

- **Authentication** — email + password sign up, sign in, sign out, session persistence, protected routes.
- **Boards** — create, rename, delete multiple boards per user.
- **Lists** — create, rename, delete lists (columns) inside a board.
- **Cards** — create, edit (title + description), delete cards inside lists.
- **Drag & drop** — move cards within a list and between lists (dnd-kit), with optimistic updates and persistence.
- **Search & filter** — search cards by title/description and filter by list.
- **Responsive UI** — mobile-first Tailwind layout; horizontally scrolling columns on smaller screens, full-width dialogs on mobile.
- **Persistence** — Supabase PostgreSQL with Row Level Security; every user only sees their own boards, lists and cards.

---

## Tech Stack

| Area | Choice |
| ---- | ------ |
| UI | React 18, TypeScript, Vite 5 |
| Styling | Tailwind CSS 3 |
| Server state | TanStack Query v5 |
| Client/UI state | Zustand |
| Drag & drop | dnd-kit (`@dnd-kit/core`, `@dnd-kit/sortable`) |
| Routing | React Router v6 |
| Backend / DB | Supabase (PostgreSQL + Auth) |
| Icons | lucide-react |
| Package manager | pnpm workspaces |

---

## Architecture Overview (FSD)

The frontend follows a **simplified Feature-Sliced Design**: six layers with a strict downward import rule.

```
shared  →  entities  →  features  →  widgets  →  pages  →  app
```

A layer may only import from layers **below** it. Each slice exposes a public API through its own `index.ts`, and there are no cross-imports between slices on the same layer, except for the deliberate composition of `entities/board` (which combines board, list and card entities to produce a single board-data query).

| Layer | Responsibility | Contents |
| ----- | -------------- | -------- |
| **app** | Composition root | Providers (`QueryClient`, `AuthProvider`), router, global styles, config guard |
| **pages** | Route-level screens | `login`, `signup`, `boards`, `board`, `not-found` |
| **widgets** | Composite UI blocks | `header`, `boards-grid`, `board-canvas` (DndContext + DragOverlay, `BoardColumn`, `SortableCard`) |
| **features** | User interactions | `auth`, `board-create`, `board-edit`, `list-create`, `list-edit`, `card-create`, `card-edit`, `card-move` (DnD), `card-search-filter` |
| **entities** | Domain models + data access | `user` (auth provider), `board` (incl. composed `useBoardData`), `list`, `card` |
| **shared** | Framework-agnostic primitives | Supabase client, UI kit (`Button`, `Input`, `Textarea`, `Dialog`, `Spinner`), utils (`cn`, positions, errors), query keys, types |

### Data flow

1. Pages call TanStack Query hooks (e.g. `useBoardData(boardId)` from `entities/board`).
2. Read queries live in `entities/*` and talk to Supabase through `shared/api/supabase`.
3. Mutations live in `features/*` (e.g. `useCreateCard`, `useMoveCard`) and invalidate the relevant query keys.
4. Drag & drop in `widgets/board-canvas` computes the target list/position (`features/card-move/model/resolveDrop`) and calls `useMoveCard`, which performs an **optimistic** cache update and rolls back on error before refetching.
5. `features/card-search-filter` keeps the transient search/filter state in a Zustand store; `widgets/board-canvas` filters cards client-side.

### Ordering model

Lists and cards store a floating-point `position`. When inserting or dropping, the new position is the midpoint between neighbours (`positionBetween` in `shared/lib/position.ts`), with a step of `1000` at the ends. This avoids renumbering whole columns on every drag.

### Backend (Supabase)

- **PostgreSQL** tables: `profiles`, `boards`, `lists`, `cards`.
- **Auth**: Supabase Auth email/password. A trigger creates a `profiles` row on signup.
- **RLS**: boards are restricted to `owner_id = auth.uid()`; lists and cards are restricted through their parent board. See [`supabase/migrations/0001_init.sql`](./supabase/migrations/0001_init.sql).
- **Cascades**: deleting a board deletes its lists and cards; deleting a list deletes its cards.
- **Triggers**: `updated_at` is maintained automatically.

---

## Repository Structure

```
.
├── apps/
│   └── web/                         # Vite + React + TypeScript frontend
│       ├── src/
│       │   ├── app/                 # providers, router, styles, config guard
│       │   ├── pages/               # route screens
│       │   ├── widgets/             # composed UI blocks
│       │   ├── features/            # user interactions + mutations
│       │   ├── entities/            # domain models, queries, API
│       │   ├── shared/              # UI kit, lib, api client, config
│       │   ├── main.tsx
│       │   └── vite-env.d.ts
│       ├── .env.example
│       ├── tailwind.config.ts
│       ├── vite.config.ts
│       └── package.json
├── supabase/
│   ├── config.toml                  # local Supabase stack config
│   └── migrations/
│       └── 0001_init.sql            # tables, indexes, RLS, triggers
├── package.json                     # workspace root scripts
├── pnpm-workspace.yaml
├── vercel.json                      # Vercel build config for the monorepo
├── README.md
└── PROMPT_HISTORY.txt
```

---

## Getting Started

### Prerequisites

- Node.js 20+ (developed on Node 24)
- pnpm 12+ (`npm i -g pnpm` or `corepack enable`)
- A free [Supabase](https://supabase.com) project

### 1. Clone and install

```bash
git clone https://github.com/DharshanSP/trello-clone.git
cd trello-clone
pnpm install
```

### 2. Create the database schema

In your Supabase project, open **SQL Editor** and run the contents of
[`supabase/migrations/0001_init.sql`](./supabase/migrations/0001_init.sql).
This creates the tables, indexes, RLS policies and triggers.

### 3. Configure authentication

For instant sign-up (recommended for demos), go to **Authentication → Providers → Email** and disable **Confirm email**. If you keep it enabled, new users must confirm via email before signing in; the sign-up form handles this case with a notice.

### 4. Configure environment variables

```bash
cp apps/web/.env.example apps/web/.env
```

Fill in the values from **Supabase → Project Settings → API**:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-public-key>
```

> Only the public anon key is used in the browser. Never commit your `.env` (it is gitignored).

### 5. Run the dev server

```bash
pnpm dev
```

Open <http://localhost:5173>, create an account, and start creating boards.

### Optional: local Supabase

If you have the Supabase CLI and Docker:

```bash
supabase start          # starts local stack
supabase db reset       # applies supabase/migrations
```

Use the printed API URL and anon key in `apps/web/.env` (default `http://127.0.0.1:54321`).

---

## Scripts

Run from the repository root:

| Command | Description |
| ------- | ----------- |
| `pnpm dev` | Start Vite dev server (`apps/web`) |
| `pnpm build` | Type-check and build production bundle |
| `pnpm preview` | Preview the production build locally |
| `pnpm typecheck` | Run `tsc -b` |
| `pnpm lint` | Run ESLint |

---

## Deployment

The repo is set up for **Vercel** with a root [`vercel.json`](./vercel.json):

- Install command: `pnpm install`
- Build command: `pnpm --filter @trello-clone/web build`
- Output directory: `apps/web/dist`
- SPA rewrites are configured so routes like `/board/:id` work on refresh.

> **Reference deployment:** live at <https://trello-clone-swart-seven.vercel.app>
> (Vercel project `dharshansps-projects/trello-clone`, connected to the GitHub
> repo). The Supabase migration has been applied, `VITE_SUPABASE_URL` and
> `VITE_SUPABASE_ANON_KEY` are configured for Production and Preview, and the
> Supabase Site URL / redirect allow-list point to the live domain. Email
> confirmation is disabled (`mailer_autoconfirm = true`) for instant demo
> sign-up — enable it in Supabase Auth settings for production use.

### Vercel dashboard

1. Import `DharshanSP/trello-clone` into Vercel.
2. Leave the root directory as the repository root (the root `vercel.json` handles the monorepo build).
3. Add environment variables for Production/Preview:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy.

### Vercel CLI

```bash
pnpm dlx vercel@latest --prod
```

(Authenticate with `vercel login` or set `VERCEL_TOKEN`.)

After deployment, add the live domain to **Supabase → Authentication → URL Configuration** (Site URL / redirect URLs) if you enable OAuth or email redirects.

---

## Database Schema Summary

| Table | Key columns | Notes |
| ----- | ----------- | ----- |
| `profiles` | `id` (PK → `auth.users`), `display_name` | Auto-created on signup by trigger |
| `boards` | `id`, `owner_id` (→ `auth.users`), `title`, timestamps | Owner-only via RLS |
| `lists` | `id`, `board_id` (→ `boards`), `title`, `position` | Cascade delete with board |
| `cards` | `id`, `list_id` (→ `lists`), `title`, `description`, `position` | Cascade delete with list |

All tables have RLS enabled and `updated_at` triggers where applicable.

---

## Known Notes / Limitations

- This is a **single-owner** clone: boards cannot be shared with other users yet.
- Search and list filtering are client-side over the loaded board.
- Card ordering uses floating-point midpoint positions — lightweight and sufficient here, but extremely dense reordering could eventually exhaust precision.
- `pnpm-workspace.yaml` overrides `rollup` with `@rollup/wasm-node`. This is a workaround for the Windows Application Control policy on the build machine that blocks Rollup's native `.node` addon; it has no effect on functionality.
