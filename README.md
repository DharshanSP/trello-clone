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

## Architecture

### 1. System Overview

The product is a static **single-page application (SPA)** that talks directly to
Supabase. There is no custom backend server: PostgREST (Supabase's
auto-generated REST API) sits in front of PostgreSQL, and every row is
authorized by Row Level Security (RLS).

```mermaid
flowchart LR
  subgraph Browser["Browser: React SPA served by Vercel CDN"]
    direction TB
    UI["pages → widgets → features"]
    Domain["entities: queries, mutations, row mappers"]
    Core["shared: Supabase client, UI kit, lib, config"]
    UI --> Domain --> Core
  end

  subgraph Supabase["Supabase project"]
    direction TB
    Auth["Auth (GoTrue)<br/>email + password, JWT sessions"]
    Rest["PostgREST<br/>auto-generated REST API"]
    DB[("PostgreSQL<br/>RLS on every table")]
    Auth --> DB
    Rest --> DB
  end

  Core -- "auth requests" --> Auth
  Core -- "REST requests with user JWT" --> Rest



```
<img width="1672" height="941" alt="Trello Clone Full-Stack Architecture" src="https://github.com/user-attachments/assets/a6218503-61f5-4702-afcb-874ecbdcb981" />

| Boundary | Technology | Responsibility |
| -------- | ---------- | -------------- |
| Presentation | React 18 + TypeScript + Tailwind CSS, bundled by Vite | Routes, forms, dialogs, board workspace |
| Client data layer | supabase-js + TanStack Query | Authenticated HTTP calls, caching, optimistic updates |
| API edge | Supabase Auth (GoTrue) + PostgREST | Email/password auth, JWT issuance, SQL over REST |
| Data & authorization | PostgreSQL + Row Level Security | Tables, constraints, triggers, per-user access control |
| Hosting | Vercel CDN | Immutable static assets + SPA fallback rewrites |

The browser never connects to PostgreSQL directly and holds no secret keys. The
only embedded credential is the Supabase **anon/publishable** key; RLS plus the
signed-in user's JWT is what limits access to that user's own rows.

---

### 2. Frontend Architecture (Feature-Sliced Design)

The frontend lives in `apps/web` and follows a **simplified Feature-Sliced
Design (FSD)**. Code is split into six layers with a strict one-way dependency
rule:

```
app  →  pages  →  widgets  →  features  →  entities  →  shared
```

#### Layer rules

1. **Imports only point downward.** A module may import from a layer below it
   (and from its own slice), never from a layer above it.
2. **Slices are isolated.** Each slice exposes a public API through its own
   `index.ts`; other slices import only from that public API, never from deep
   file paths.
3. **One documented exception.** `entities/board/model/boardData.ts` imports
   from `entities/list` and `entities/card` (through their public APIs) to
   compose the board aggregate query. This deliberate composition is the only
   same-layer cross-import, and it keeps `useBoardData` as a single hook for
   the board page.
4. **Segments inside a slice:**
   - `ui/` — React components belonging to the slice
   - `model/` — hooks, stores, types, pure logic (no JSX)
   - `api/` — Supabase queries/mutations and snake_case → camelCase row mappers
     (entities only)
   - `index.ts` — the slice's public surface
5. **Path alias:** `@/*` maps to `apps/web/src/*` (configured in
   `vite.config.ts` and `tsconfig`).

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ app       App, AppProviders (QueryClient + AuthProvider), AppRouter,         │
│           ProtectedRoute, ConfigNotice, global styles                        │
├──────────────────────────────────────────────────────────────────────────────┤
│ pages     login · signup · boards · board · not-found                        │
├──────────────────────────────────────────────────────────────────────────────┤
│ widgets   header · boards-grid · board-canvas                                │
│           (DndContext, DragOverlay, BoardColumn, SortableCard)               │
├──────────────────────────────────────────────────────────────────────────────┤
│ features  auth · board-create · board-edit · list-create · list-edit ·       │
│           card-create · card-edit · card-move · card-search-filter           │
├──────────────────────────────────────────────────────────────────────────────┤
│ entities  user (auth session) · board (+ composed board-data query) ·        │
│           list · card                                                        │
├──────────────────────────────────────────────────────────────────────────────┤
│ shared    api/supabase · config/env · lib (cn, errors, format, position,     │
│           queryKeys) · ui kit (Button, Input, Textarea, Dialog, Spinner)     │
└──────────────────────────────────────────────────────────────────────────────┘
  imports allowed only downward ↓
```

#### Slice catalogue

| Layer | Slice | Responsibility | Key public exports / files |
| ----- | ----- | -------------- | -------------------------- |
| **app** | — | Composition root: config guard, providers, router | `App.tsx`, `providers/AppProviders.tsx`, `router/AppRouter.tsx`, `router/ProtectedRoute.tsx`, `ui/ConfigNotice.tsx` |
| **pages** | `login` | Sign-in screen | `LoginPage` |
| **pages** | `signup` | Registration screen | `SignupPage` |
| **pages** | `boards` | Dashboard with the user's boards | `BoardsPage` (uses `useBoards`, `BoardsGrid`, `CreateBoardDialog`) |
| **pages** | `board` | Board workspace | `BoardPage` (uses `useBoardData`, `AppHeader`, `BoardToolbar`, `BoardCanvas`, `EditBoardDialog`) |
| **pages** | `not-found` | 404 fallback | `NotFoundPage` |
| **widgets** | `header` | Sticky top bar: logo, optional back link/title, user name, sign out, actions slot | `AppHeader` |
| **widgets** | `boards-grid` | Grid of gradient board cards; opens a board or its settings dialog | `BoardsGrid` |
| **widgets** | `board-canvas` | Drag-and-drop workspace: `DndContext`, sensors, `DragOverlay`, columns (`useDroppable`), sortable cards, add-list form | `BoardCanvas`, `BoardColumn`, `SortableCard` |
| **features** | `auth` | Email/password forms + auth calls | `LoginForm`, `SignupForm`, `signUpWithEmail`, `signInWithEmail`, `signOutUser` |
| **features** | `board-create` | Create-board dialog + mutation | `CreateBoardDialog`, `useCreateBoard` |
| **features** | `board-edit` | Rename/delete board dialog + mutations | `EditBoardDialog`, `useUpdateBoard`, `useDeleteBoard` |
| **features** | `list-create` | Inline "add list" form + mutation | `AddListForm`, `useCreateList` |
| **features** | `list-edit` | Rename/delete list dialogs + mutations | `ListActions`, `EditListDialog`, `DeleteListDialog`, `useUpdateList`, `useDeleteList` |
| **features** | `card-create` | Inline "add card" form + mutation | `AddCardForm`, `useCreateCard` |
| **features** | `card-edit` | Edit/delete card dialog + mutations | `CardEditorDialog`, `useUpdateCard`, `useDeleteCard` |
| **features** | `card-move` | Pure drop-resolution logic + optimistic move mutation + droppable-id prefix | `resolveDrop`, `LIST_DROPPABLE_PREFIX`, `useMoveCard` |
| **features** | `card-search-filter` | Search/filter store, toolbar, pure matcher | `BoardToolbar`, `useCardFilterStore`, `matchesCardFilter` |
| **entities** | `user` | Auth session context/provider and `useAuth` | `AuthProvider`, `useAuth`, `AppUser` |
| **entities** | `board` | Board model, board list/detail queries, composed board-data query, CRUD primitives | `useBoards`, `useBoardData`, `fetchBoardData`, `fetchBoard`, `insertBoard`, `updateBoardRecord`, `deleteBoardRecord` |
| **entities** | `list` | List model + list queries/mutations | `fetchLists`, `insertList`, `updateListRecord`, `deleteListRecord`, `BoardList` |
| **entities** | `card` | Card model + card queries/mutations | `fetchCardsByListIds`, `insertCard`, `updateCardRecord`, `deleteCardRecord`, `Card` |
| **shared** | — | Infrastructure and primitives | `api/supabase.ts`, `config/env.ts`, `lib/{cn,errors,format,position,queryKeys}.ts`, `ui/*` |

**Responsibility split in practice:** pages decide *what* to show for a route,
widgets arrange composite UI and own layout-level interaction (like the drag
context), features own *user actions* (forms, dialogs, mutations), entities own
*domain models and data access*, and shared holds anything reusable that knows
nothing about the domain.

---

### 3. Runtime Composition, Routing & Guards

1. `apps/web/src/main.tsx` mounts `<App />` in `React.StrictMode`.
2. `app/App.tsx` checks `isSupabaseConfigured` (`shared/config/env.ts`, true
   when both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are present).
   - If missing → renders `ConfigNotice` with setup instructions instead of a
     broken app (the Supabase client module also logs a console error and uses
     safe placeholder values so imports don't crash).
3. `app/providers/AppProviders.tsx` wraps the tree in:
   - `QueryClientProvider` with one `QueryClient` (`staleTime: 30_000`,
     `retry: 1`, `refetchOnWindowFocus: false`);
   - `AuthProvider` (`entities/user`).
4. `AuthProvider` owns the session lifecycle:
   - calls `supabase.auth.getSession()` on mount;
   - subscribes once to `supabase.auth.onAuthStateChange`;
   - exposes `{ session, user, loading }` via context, where `user` is the
     mapped `AppUser` (`id`, `email`, `displayName` from
     `user_metadata.display_name`);
   - `useAuth()` is the only way components read it.
5. `app/router/AppRouter.tsx` defines the routes:

| Path | Page | Access | Behavior |
| ---- | ---- | ------ | -------- |
| `/login` | `LoginPage` | Public | Redirects authenticated users to `/`; otherwise renders `LoginForm` |
| `/signup` | `SignupPage` | Public | Renders `SignupForm` |
| `/` | `BoardsPage` | Protected | Lists the user's boards; create/edit/delete board |
| `/board/:boardId` | `BoardPage` | Protected | Loads and renders one board workspace |
| `*` | `NotFoundPage` | Public | 404 fallback |

6. `ProtectedRoute` (layout route around `/` and `/board/:boardId`):
   - while `auth.loading` is true → `FullPageSpinner` (avoids a redirect flash
     before the persisted session is restored);
   - no user → `<Navigate to="/login" replace state={{ from: location.pathname }} />`;
   - authenticated → `<Outlet />`.
7. After a successful sign-in, `LoginForm` navigates to `/`; after sign-up,
   `SignupForm` navigates to `/` only if Supabase immediately returned a
   session, otherwise it displays a "check your email" notice.
8. `AppHeader` shows `user.displayName ?? user.email` and a sign-out button that
   calls `signOutUser()` and navigates to `/login`.

---

### 4. State Management & Caching Model

State is deliberately split by ownership and lifetime:

| State | Owner | Shape / key | Lifetime |
| ----- | ----- | ----------- | -------- |
| Server data | TanStack Query | `['boards']`, `['board-data', boardId]` | Cached; stale after 30 s; invalidated by mutations |
| Auth session | Supabase Auth + `AuthProvider` context | `Session`, `AppUser`, `loading` | App lifetime; tokens auto-refreshed |
| Search/filter | Zustand `useCardFilterStore` | `{ query, listId }` + setters + `reset` | Until cleared or board changes |
| Drag gesture | `BoardCanvas` local `useState` | `activeId: string \| null` | During one drag |
| Forms & dialogs | Component local `useState` | field values, error strings, open flags | While the component is mounted |

#### Query keys

Defined in `apps/web/src/shared/lib/queryKeys.ts`:

| Key | Factory | Read by | Purpose |
| --- | ------- | ------- | ------- |
| `['boards']` | `queryKeys.boards` | `useBoards` → `BoardsPage` | The signed-in user's board list |
| `['board-data', boardId]` | `queryKeys.boardData(boardId)` | `useBoardData` → `BoardPage` | Aggregate `{ board, lists, cards }` for one board |

#### Mutation → cache invalidation matrix

| Mutation hook | Entity API call | Cache effect on success |
| ------------- | --------------- | ----------------------- |
| `useCreateBoard` | `insertBoard` | invalidates `['boards']` |
| `useUpdateBoard` | `updateBoardRecord` | invalidates `['boards']` and `['board-data', id]` |
| `useDeleteBoard` | `deleteBoardRecord` | invalidates `['boards']`; removes `['board-data', id]` |
| `useCreateList` | `insertList` | invalidates `['board-data', boardId]` |
| `useUpdateList` / `useDeleteList` | `updateListRecord` / `deleteListRecord` | invalidates `['board-data', boardId]` |
| `useCreateCard` | `insertCard` | invalidates `['board-data', boardId]` |
| `useUpdateCard` / `useDeleteCard` | `updateCardRecord` / `deleteCardRecord` | invalidates `['board-data', boardId]` |
| `useMoveCard` | `updateCardRecord` | **optimistic patch** of `['board-data', boardId]`, rollback on error, invalidate `onSettled` |

**Why an aggregate board query?** One cache entry (`board-data`) drives the
entire board workspace. Any list/card mutation simply invalidates that key, and
the page re-renders from a single consistent snapshot. The trade-off is that
each board change refetches the board's three read queries (board, lists,
cards); for the target scale (a personal board of a few dozen cards) this is
simpler and fast enough.

---

### 5. Key Flow Walkthroughs

#### 5.1 Authentication & session lifecycle

1. **Sign up** — `SignupForm` calls `signUpWithEmail({ email, password,
   displayName })` → `supabase.auth.signUp` with
   `options.data.display_name`.
2. **Profile creation** — on `auth.users` insert, the database trigger
   `on_auth_user_created` runs `public.handle_new_user()`, which inserts a
   `profiles` row using the metadata `display_name` (falling back to the email
   local part).
3. **Session** — if email confirmation is disabled (as in the demo deployment),
   Supabase returns a session immediately and the form navigates to `/`.
   Otherwise the form shows a notice to confirm the email first.
4. **Sign in** — `LoginForm` calls `signInWithEmail` →
   `supabase.auth.signInWithPassword`; the new session is broadcast by
   `onAuthStateChange` to `AuthProvider`.
5. **Protected UI** — `ProtectedRoute` sees a user and renders the route;
   `AppHeader` shows the display name/email and a sign-out control.
6. **Sign out** — `signOutUser()` → `supabase.auth.signOut()`, then navigate to
   `/login`; the auth listener clears the context user.
7. **Token handling** — the Supabase client is created with
   `persistSession: true`, `autoRefreshToken: true`,
   `detectSessionInUrl: true`. supabase-js stores the session in browser
   storage, attaches the user's JWT to REST requests, and refreshes it
   automatically. Postgres derives `auth.uid()` from that JWT.

#### 5.2 Loading a board (read path)

1. `BoardPage` reads `boardId` from the route and calls
   `useBoardData(boardId)`.
2. The query runs `fetchBoardData(boardId)` in `entities/board/model/boardData.ts`:
   - `fetchBoard(boardId)` and `fetchLists(boardId)` run in parallel with
     `Promise.all`;
   - cards are fetched with a single `fetchCardsByListIds(listIds)` call using
     `.in('list_id', ids)` (no N+1 queries; skipped when there are no lists).
3. Entity API functions map raw snake_case rows into camelCase domain types
   (`Board`, `BoardList`, `Card`).
4. The aggregate `{ board, lists, cards }` is cached under
   `['board-data', boardId]`.
5. `BoardCanvas` sorts lists and cards by `position` and groups cards by
   `listId` in memory; the board title is shown in `AppHeader`; the filter
   state resets whenever `boardId` changes.

#### 5.3 Mutations (write path)

1. A feature form or dialog invokes its mutation hook, e.g.
   `useCreateCard(boardId)`.
2. The hook calls an entity API function (`insertCard` etc.), which executes a
   PostgREST request and returns the mapped row (writes use
   `.select().single()` when the created/updated record is needed).
3. On success the hook invalidates the keys from the matrix above, so TanStack
   Query refetches and the UI updates from the cache.
4. Errors propagate to the calling component and are rendered in place via
   `getErrorMessage(error, fallback)` (`shared/lib/errors.ts`). Database check
   constraints and RLS denials surface as these errors.

#### 5.4 Drag & drop (optimistic write path)

**Setup** (`widgets/board-canvas/ui/BoardCanvas.tsx`, `BoardColumn.tsx`,
`SortableCard.tsx`):

- `DndContext` uses a `PointerSensor` with a 6 px activation distance (so plain
  clicks still open the card editor) and a `KeyboardSensor` with
  `sortableKeyboardCoordinates` for keyboard drag; collision detection is
  `closestCorners`.
- **IDs:** each card is sortable under its card UUID; each column's card
  container is a `useDroppable` with id `list:<listId>` (built from
  `LIST_DROPPABLE_PREFIX` in `features/card-move`).
- Each column wraps its cards in `SortableContext` with
  `verticalListSortingStrategy`; `SortableCard` provides drag handle/listener
  attributes.
- On drag start, `activeId` is stored and `DragOverlay` renders a floating card
  preview following the pointer.

**Drop resolution** — `handleDragEnd` calls the pure function
`resolveDrop(cards, activeId, overId)`:

1. If dropped on a list container (`list:<id>`): append after the last card of
   that list (`last.position + 1000`, or `1000` if empty).
2. If dropped on a card: the target list is that card's list. Build the target
   list's cards excluding the active card, sorted by `position`, and find the
   hovered card's index.
   - Moving **down** within the same list → insert *after* the hovered card.
   - Otherwise → insert *before* the hovered card.
3. The new position is `positionBetween(before, after)` (midpoint of the two
   neighbours; ±1000 at the ends — see §5.6).
4. If nothing valid was resolved (unknown card/list), the drop is ignored.

```mermaid
sequenceDiagram
  actor User
  participant Canvas as BoardCanvas
  participant Resolve as resolveDrop
  participant Move as useMoveCard
  participant Cache as TanStack Query cache
  participant DB as Supabase REST

  User->>Canvas: Drop card on another card or on a list column
  Canvas->>Resolve: resolveDrop(cards, activeId, overId)
  Resolve-->>Canvas: { listId, position }
  Canvas->>Move: mutate({ cardId, listId, position })
  Move->>Cache: onMutate: cancel queries + optimistic patch
  Move->>DB: PATCH /rest/v1/cards (id = cardId)
  alt request succeeds
    DB-->>Move: updated card row (200)
  else request fails
    Move->>Cache: onError: restore previous snapshot
  end
  Move->>Cache: onSettled: invalidate ['board-data', boardId]
```

**Optimistic mutation** (`features/card-move/model/useMoveCard.ts`):

- `onMutate`: cancels in-flight `board-data` queries, snapshots the previous
  aggregate, and patches the moved card's `listId`/`position` in the cache.
- `onError`: restores the snapshot, so a rejected move snaps the card back.
- `onSettled`: invalidates `['board-data', boardId]` to reconcile with the
  server (authoritative positions, `updated_at`, etc.).

Because the optimistic patch matches the position computed by `resolveDrop`,
the card stays visually where the user dropped it while the request is in
flight. The drop is resolved against the **full** card list (not the filtered
view), so ordering stays correct even while a search filter is active.

#### 5.5 Search & filter

1. `BoardToolbar` (rendered by `BoardPage` under the header, receiving the
   board's lists) writes to the Zustand store `useCardFilterStore`:
   `query` (text) and `listId` (selected list or `null`). A "Clear" button
   resets both.
2. `BoardCanvas` reads those two values and filters cards client-side via
   `matchesCardFilter(card, query, listId)`:
   - optional list restriction (`card.listId === listId`);
   - case-insensitive substring match on `title` or `description`.
3. Visible cards are sorted by position and passed to their columns; the count
   badge in each column reflects the visible cards.
4. Filtering never sends a request to the server; it operates on the already
   loaded board and resets when the route's board changes.

#### 5.6 Ordering model

- `lists.position` and `cards.position` are `double precision` with default
  `1000`, sorted ascending.
- `shared/lib/position.ts`:
  - `POSITION_STEP = 1000`
  - `nextPosition(positions)` = `max(positions) + 1000` (or `1000` if empty) —
    used when appending a new list or card.
  - `positionBetween(before, after)`:
    - neither neighbour → `1000`
    - only `after` → `after - 1000` (insert before the first item)
    - only `before` → `before + 1000` (insert after the last item)
    - both → `(before + after) / 2` (midpoint)
- A move updates one row only (the moved card); sibling cards are never
  renumbered. Repeated midpoint splits can eventually exhaust floating-point
  precision, which is acceptable for this scope (no rebalancing job).

---

### 6. Backend Architecture (Supabase)

#### 6.1 Entity-relationship model

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "1:1, created by trigger"
  AUTH_USERS ||--o{ BOARDS : "owns"
  BOARDS ||--o{ LISTS : "contains"
  LISTS ||--o{ CARDS : "contains"

  AUTH_USERS {
    uuid id PK
    text email
  }
  PROFILES {
    uuid id PK
    text display_name
    timestamptz created_at
  }
  BOARDS {
    uuid id PK
    uuid owner_id FK
    text title
    timestamptz created_at
    timestamptz updated_at
  }
  LISTS {
    uuid id PK
    uuid board_id FK
    text title
    float8 position
    timestamptz created_at
    timestamptz updated_at
  }
  CARDS {
    uuid id PK
    uuid list_id FK
    text title
    text description
    float8 position
    timestamptz created_at
    timestamptz updated_at
  }
```

#### 6.2 Tables, constraints and indexes

The full DDL lives in [`supabase/migrations/0001_init.sql`](./supabase/migrations/0001_init.sql).

| Table | Columns and constraints | Indexes | Notes |
| ----- | ----------------------- | ------- | ----- |
| `profiles` | `id uuid PK` → `auth.users(id)` on delete cascade; `display_name text`; `created_at timestamptz default now()` | PK | 1:1 with the auth user; created by signup trigger |
| `boards` | `id uuid PK default gen_random_uuid()`; `owner_id uuid not null` → `auth.users(id)` on delete cascade; `title text not null` with trimmed length 1–80; `created_at`, `updated_at` | `boards_owner_id_idx (owner_id)` | Root aggregate owned by one user |
| `lists` | `id uuid PK`; `board_id uuid not null` → `boards(id)` on delete cascade; `title text not null` with trimmed length 1–60; `position float8 not null default 1000`; `created_at`, `updated_at` | `lists_board_id_position_idx (board_id, position)` | Columns inside a board |
| `cards` | `id uuid PK`; `list_id uuid not null` → `lists(id)` on delete cascade; `title text not null` with trimmed length 1–140; `description text` nullable with length ≤ 2000; `position float8 not null default 1000`; `created_at`, `updated_at` | `cards_list_id_position_idx (list_id, position)` | Tasks inside a list |

The migration enables the `pgcrypto` extension for `gen_random_uuid()`.

#### 6.3 Row Level Security (RLS)

RLS is enabled on all four tables. Every operation is governed by a policy
using `auth.uid()` (derived from the request's JWT):

| Table | Policy predicate | Policies |
| ----- | ---------------- | -------- |
| `profiles` | `auth.uid() = id` | select, insert, update (no direct delete policy) |
| `boards` | `owner_id = auth.uid()` | select, insert, update, delete |
| `lists` | `exists (select 1 from boards b where b.id = board_id and b.owner_id = auth.uid())` | select, insert, update, delete |
| `cards` | `exists (select 1 from lists l join boards b on b.id = l.board_id where l.id = list_id and b.owner_id = auth.uid())` | select, insert, update, delete |

Insert policies use the same predicate as a `WITH CHECK`; update policies use
it as both `USING` and `WITH CHECK`. In practice this means:

- a user can only read/write boards they own;
- lists and cards are reachable only through the ownership chain
  `card → list → board → owner`;
- a denied insert/update is rejected by PostgREST (HTTP 403), while a denied
  update/delete simply matches zero rows.

**Grants** (from the migration): `usage on schema public` to `anon,
authenticated`; `select, insert, update, delete` on the four tables to
`authenticated` only — so anonymous requests have no table access, and
authenticated requests are still filtered row-by-row by RLS.

**Client security model:** the browser ships only the public anon/publishable
key. The anon key identifies the project but cannot bypass RLS; the signed-in
user's JWT determines `auth.uid()`. The Supabase `service_role` key is never
used in the app and must never be exposed to the client.

#### 6.4 Triggers and cascades

- **`set_updated_at()`** — `before update` trigger on `boards`, `lists` and
  `cards` sets `updated_at = now()`. The board cards in the dashboard display
  this timestamp.
- **`handle_new_user()`** — `security definer` function
  (`search_path = public`) executed by trigger `on_auth_user_created` after
  insert on `auth.users`. It inserts `profiles(id, display_name)` with
  `display_name` from `raw_user_meta_data->>'display_name'` if non-empty, else
  the email local part (`split_part(email, '@', 1)`); `on conflict (id) do
  nothing`.
- **Cascades:** deleting an `auth.users` row cascades to `profiles` and
  `boards`; deleting a board cascades to its lists and cards; deleting a list
  cascades to its cards. Deleting a card affects only that card.

#### 6.5 Auth configuration notes

- Email/password provider with JWT sessions. In the reference deployment the
  Supabase Site URL and redirect allow-list point at the production domain
  (`https://trello-clone-swart-seven.vercel.app/**`) plus local development
  (`http://localhost:5173/**`), and email confirmation is disabled
  (`mailer_autoconfirm = true`) so demo sign-ups receive a session instantly.
- No OAuth providers, Edge Functions, Realtime subscriptions or Storage buckets
  are used. `supabase/config.toml` is provided for running the stack locally
  with the Supabase CLI.

---

### 7. Build & Deployment Architecture

#### Repository layout

| Path | Role |
| ---- | ---- |
| root `package.json` | Workspace scripts that delegate to `@trello-clone/web` via `pnpm --filter` |
| `pnpm-workspace.yaml` | Workspace packages (`apps/*`) + build-script allowlist |
| `apps/web/` | Vite + React + TypeScript SPA (`src/app`, `pages`, `widgets`, `features`, `entities`, `shared`) |
| `supabase/` | `config.toml` + `migrations/0001_init.sql` (schema source of truth) |
| `vercel.json` | Root-level build/output/rewrite config so the monorepo deploys from the repo root |

#### Production request path

```
GitHub main ──push──▶ Vercel build (pnpm install ▸ tsc -b && vite build)
                              │
                              ▼
                    apps/web/dist (static assets)
                              │
User browser ──HTTPS──▶ Vercel CDN ──(SPA rewrite /(.*) → /index.html)──▶ index.html + hashed JS/CSS
                              │
                              └──▶ supabase-js ──HTTPS──▶ Supabase Auth / PostgREST ──▶ PostgreSQL (RLS)
```

- `apps/web` scripts: `dev` = `vite`, `build` = `tsc -b && vite build`,
  `preview` = `vite preview`, `lint` = `eslint .`, `typecheck` = `tsc -b`.
- Root `vercel.json` sets:
  - `installCommand`: `pnpm install`
  - `buildCommand`: `pnpm --filter @trello-clone/web build`
  - `outputDirectory`: `apps/web/dist`
  - `framework`: `vite`
  - `rewrites`: `{"source": "/(.*)", "destination": "/index.html"}` — deep
    links such as `/board/<id>` are served the SPA shell.
- **Vite env inlining:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are
  read at build time (`import.meta.env`) and baked into the bundle. They must
  therefore be configured in Vercel for the target environments (Production and
  Preview); changing them requires a redeploy.
- **Bundle splitting:** `vite.config.ts` defines `manualChunks` for `react`
  (react, react-dom, react-router-dom), `supabase`, `query` (TanStack Query),
  and `dnd` (`@dnd-kit/*`), keeping the main app chunk small and cache-friendly.
- **Config guard:** a missing env var shows `ConfigNotice` at runtime instead
  of a white screen.

#### Database provisioning

- The schema is version-controlled in `supabase/migrations/0001_init.sql` and
  can be applied by pasting it into the Supabase SQL Editor, via
  `supabase db reset` (local stack), `supabase db push` (CLI), or the
  Management API.
- The reference project was provisioned through the Management API; the
  migration was sent as 35 complete statement chunks because a single request
  exceeded the API payload limit (413).
- Live verification covered signup, profile trigger, board/list/card CRUD,
  card position updates, RLS isolation between two users, and cascade delete
  (details in [`PROMPT_HISTORY.txt`](./PROMPT_HISTORY.txt)).

#### Environment toolchain note

`pnpm-workspace.yaml` enables the `esbuild` install script and overrides
`rollup` with `@rollup/wasm-node`. This is a workaround for a Windows
Application Control policy on the build machine that blocks Rollup's native
`.node` addon; it does not change application behavior and is harmless on other
platforms.

---

### 8. Architectural Decisions & Trade-offs

| Decision | Rationale | Trade-off / limit |
| -------- | --------- | ----------------- |
| Aggregate `board-data` query (board + lists + cards) | One cache key, one invalidation target, consistent snapshot | Every board mutation refetches three read queries; acceptable for small personal boards |
| Direct browser → Supabase (no custom API server) | No server code to build/host; auth and authorization handled by Supabase + RLS | Business logic lives only in SQL constraints/triggers; no app-level backend layer |
| RLS as the authorization boundary | Every REST request is filtered server-side using the verified JWT | Policies must be updated with every new table/relationship (covered in the migration) |
| Optimistic updates only for drag & drop | Keeps dragging responsive; rollback via a cache snapshot is simple | Other mutations wait for the server before updating the UI |
| Floating-point midpoint ordering | Moving a card updates a single row; no renumbering | Extremely dense repeated splits can exhaust precision; no rebalancing |
| Client-side search/filter (Zustand) | Instant, zero network requests, simple code | Searches only the loaded board; not suitable for huge datasets |
| Single-owner boards, no realtime | Matches the simplified scope; ownership predicate is simple and testable | No sharing/collaboration; other tabs/clients don't receive live pushes (`refetchOnWindowFocus` is disabled, stale time 30 s) |
| Session state in React context + Supabase listener | Single source of truth; avoids duplicate auth state | Not persisted outside the Supabase client's own storage |
| Local error states via `getErrorMessage` | Every form/query shows actionable errors without a global error framework | No centralized error boundary or telemetry |

---

### 9. Extending the Architecture

Example: adding **card labels**. The same steps apply to any new feature:

1. **Database first** — add a migration under `supabase/migrations/` that
   creates the table/columns, indexes, enables RLS, and adds owner-chain
   policies (plus an `updated_at` trigger if the table is mutable).
2. **Entity layer** — add domain types and API functions (row mapper +
   Supabase calls) in `entities/card` or a new `entities/label` slice; export
   them through the slice's `index.ts`.
3. **Feature layer** — create `features/card-label` with `model/` hooks
   (mutations invalidate `queryKeys.boardData(boardId)`) and `ui/` components;
   export the public surface via `index.ts`.
4. **Compose upward** — render the new controls from
   `widgets/board-canvas` (`BoardColumn`, `SortableCard`,
   `CardEditorDialog`) and only wire them in `pages/*` if a route-level change
   is needed.
5. **Respect the rules** — imports only downward, cross-slice imports through
   `index.ts`, no JSX in `model/`.
6. **Verify** — `pnpm typecheck`, `pnpm lint`, `pnpm build`.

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
