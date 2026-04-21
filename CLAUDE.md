# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Vite dev server (SSR) — default http://localhost:5173
npm run build      # production build (react-router build)
npm run start      # serve production build (react-router-serve ./build/server/index.js)
npm run typecheck  # react-router typegen && tsc — MUST run typegen before tsc, otherwise `./+types/*` imports break
```

No test runner is configured.

## Stack

- **React Router v7** in framework (SSR) mode, Vite 6, TypeScript strict
- **Tailwind v4** via `@tailwindcss/vite` (no PostCSS/tailwind.config.js — CSS-first via `@theme inline`)
- **shadcn/ui** components pasted into the repo (not installed) — configured for CLI via `components.json`
- **@freshgum/typedi** for DI (fork of TypeDI that requires **explicit** dependency lists and does **not** rely on `reflect-metadata`)

## Top-level folder split

```
app/
├── client/        browser-only (features, UI, Tailwind CSS)
├── server/        server-only (clean architecture)
├── shared/        truly shared contracts (currently: intent string constants)
├── routes/        React Router bindings (loader/action/meta + UI entry)
├── root.tsx       framework-mandated root module
└── routes.ts      explicit route config (index + resource routes)
```

**Why this matters**: `client/` and `server/` never import each other. `shared/` is reserved for code that must be byte-identical on both sides (so far: `TODO_INTENTS` strings that the client uses to submit and the server uses to dispatch). If you need a util that could run in both but isn't a shared contract, put it on the side where it's used.

## Server: clean architecture layers

Dependencies flow strictly inward (domain has no outward imports).

```
server/
├── domain/
│   ├── entities/               Todo, Tag (validate invariants in constructor; expose toJSON)
│   ├── repositories/           ITodoRepository, ITagRepository (interfaces only)
│   └── tokens.ts               TODO_REPOSITORY, TAG_REPOSITORY — typed `Token<Interface>`
├── application/use-cases/      one class per operation (ListTodos, CreateTodo, AttachTagToTodo, ...)
├── infrastructure/repositories/ InMemory{Todo,Tag}Repository — singleton Map-based store
├── interfaces/
│   ├── controllers/            TodoController, TagController — transport-agnostic orchestration;
│   │                           may throw `Response` for HTTP-mapped errors (400/404)
│   └── http/                   domain-grouped HTTP adapters: todos.ts, tags.ts ⭐
├── shared/                     Logger, IdGenerator (DI-registered utility classes)
└── container.ts                composition root
```

### The HTTP adapter layer (`server/interfaces/http/`)

This is the key non-obvious layer. It parses raw HTTP inputs (FormData) and delegates to controllers. **Routes never call controllers directly** — they go through `todoHttp.*` / `tagHttp.*`.

Benefits:
- Page actions and `/api/*` resource routes share one place for FormData parsing per domain
- Moving from multiple pages or adding a JSON/mobile transport later means adding `createFromJson` alongside `create`, not touching controllers or use cases
- Each route file becomes a thin dispatcher

### DI with @freshgum/typedi

The original `typedi` was abandoned and its reflect-metadata requirement is unreliable under Vite/esbuild. The fork makes dependencies **explicit**:

```ts
@Service([TODO_REPOSITORY, IdGenerator, Logger])   // deps listed here, IN CONSTRUCTOR ORDER
export class CreateTodoUseCase {
  constructor(
    private readonly todoRepository: ITodoRepository,
    private readonly ids: IdGenerator,
    private readonly logger: Logger,
  ) {}
}

@Service({ id: TODO_REPOSITORY }, [])              // bind token → implementation
export class InMemoryTodoRepository implements ITodoRepository { ... }
```

Gotchas:
- **Order of the deps array MUST match the constructor parameter order** — the fork has no metadata to cross-check
- `container.ts` does **side-effect imports** of `InMemory{Todo,Tag}Repository.ts` because nothing else in the import graph references those classes directly (use cases depend on the tokens). Without the side-effect imports the token bindings never register.
- `container.ts` caches on `globalThis.__APP_CONTAINER__` so in-memory data survives Vite HMR module re-evaluation. Don't remove this.

## Routes: package-folder layout

```
routes/
├── todos/
│   ├── route.tsx               4-line barrel — the only file React Router knows about
│   ├── loader.ts               GET handler — imports http adapters
│   ├── action.ts               intent dispatcher (reads formData.get("intent") → registry)
│   ├── meta.ts                 page <title>/meta
│   └── intents/index.ts        intent-string → http-handler map (single source of truth per page)
└── api/
    └── tags.ts                 resource route (standalone URL, same http adapter module)
```

`route.tsx` is deliberately a pure barrel:
```tsx
export { TodoPage as default } from "~/client/features/todos/ui/TodoPage";
export { loader } from "./loader";
export { action } from "./action";
export { meta } from "./meta";
```

React Router requires `loader`, `action`, `default`, `meta`, etc. to come from **one module**; the barrel collapses that requirement to 4 lines so real logic lives in dedicated files.

### Adding a mutation

1. Add a function to `server/interfaces/http/<domain>.ts` (parses FormData, calls controller)
2. Add an intent constant in `app/shared/intents/todo-intents.ts`
3. Add one line to `routes/todos/intents/index.ts` mapping the intent to the handler
4. Add a method to `useTodoMutations` (or a new domain hook) that calls `fetcher.submit({ intent, ... })`

No other file changes.

### Page action vs resource route — when to use which

- **Page action** (`POST /`): the mutation belongs to this page's aggregate. `useFetcher().submit(data)` with no `action` option sends to the current route. Use for Todo CRUD and Todo-Tag attach/detach (Todo aggregate changes).
- **Resource route** (`routes/api/*.ts`, `POST /api/...`): the domain is independent and multiple pages may share it. Pass `action: "/api/..."` explicitly. Use for Tag CRUD.

Both paths call the same `server/interfaces/http/*` module — the split is about URL shape and discoverability, not logic duplication.

## Client: feature-sliced layout

```
client/
├── components/ui/     shadcn components (Button, Input, Card, Checkbox, Badge, Label)
├── features/
│   ├── todos/
│   │   ├── types.ts            Todo contract (frontend-local; decoupled from server DTO)
│   │   ├── hooks/              useTodos (query, wraps useLoaderData)
│   │   │                       useTodoMutations, useTodoTagMutations (commands, wrap useFetcher)
│   │   ├── headless/           render-props components — state/handlers only, NO markup
│   │   └── ui/TodoPage.tsx     presentational, composes headless
│   └── tags/                   same layout
├── lib/utils.ts                cn() — clsx + tailwind-merge
├── utils/formatDate.ts         pure utilities
└── app.css                     Tailwind v4 entry + shadcn theme tokens
```

**Headless + UI split** is deliberate: `headless/*` exposes `(props) => ReactNode` via `children` so the same state can be rendered by different presentation components. `ui/*` consumes headless and owns all styling.

**Per-domain `useFetcher` keys** (`useFetcher({ key: "todos" })` etc.) isolate pending states — creating a tag doesn't lock the Todo list's spinner.

## Framework quirks to know

- **`.react-router/types/`** is generated by `react-router typegen` — it's gitignored, produced on every `dev`/`build`/`typecheck`. `tsconfig.json`'s `rootDirs` maps it virtually alongside `app/` so imports like `import type { Route } from "./+types/route"` resolve.
- **Typegen ordering**: `typecheck` script chains `react-router typegen && tsc`. Reversing the order breaks type imports on a clean checkout.
- **Intent contract as shared constants**: `app/shared/intents/todo-intents.ts` is the single source of truth for intent strings. Both `useTodoMutations` and `todoIntentRegistry` import from it — never hard-code the strings.
- **Side-effect imports in `container.ts`** are load-bearing, not removable. Comment explains why.
- **shadcn CLI**: `components.json` is configured with aliases pointing at `~/client/components/ui` and `~/client/lib/utils`. `npx shadcn@latest add <component>` will place files correctly.

## Dark mode

`<html className="dark">` is hardcoded in `app/root.tsx`. The shadcn theme provides light tokens too (`:root` block in `app.css`) but there's no toggle wired up yet.

## In-memory caveat

Repositories hold data in a `Map`. Dev-mode HMR preserves it via the `globalThis` cache, but a process restart wipes everything. Replacing with a real store means swapping the implementation in `server/infrastructure/repositories/` and changing the `@Service({ id: TOKEN }, [])` registration in one place — no use-case or controller changes.
