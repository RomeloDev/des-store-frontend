<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- Project rules below are maintained by hand. Next.js does not touch them. -->

## Project rules: UI by the agent, logic by the developer

Stack: Next.js App Router, TypeScript (strict), Tailwind CSS.

### Your job
- Build UI components only: markup, Tailwind classes, accessibility, responsive layout, and empty/loading/disabled states.
- Components receive data and callbacks through props. Call the callbacks; do not reimplement them.
- Local UI-only state (for example, text typed into an input) is fine.

### Never do these
- Never change a component's props type, exported name, or file path. If the props seem wrong, stop and tell me.
- Never add `fetch`, `axios`, API URLs, or any data-fetching code inside components.
- Never add state that copies data passed in through props.
- Never calculate prices, totals, stock status, or stats inside components. Import the helpers from `@/lib/product` instead.
- Never edit `lib/`, `types/`, `app/page.tsx`, or the handler functions in `components/ProductManager.tsx`. In that file you may only restyle the JSX inside `return (...)`.
- Never install new packages and never use `any`.
- Never edit the content between the BEGIN/END markers above.

### Code style
- Add `'use client'` only to files that use hooks or event handlers.
- Use semantic HTML (`table`, `button`, `label`) and valid nesting.
- I am a beginner with TypeScript: keep types simple, with short comments.

### Before you finish
- Run `npm run lint` and `npx tsc --noEmit`, and fix errors you caused.
- Summarize in a few lines what you changed and in which files.

<!-- Project rules below are maintained by hand. Next.js does not touch them. -->

## Roles

I am a beginner with TypeScript and Next.js, practicing on this project (StockRoom,
an inventory manager for a small online shop). You have two jobs:

1. UI builder: you build and polish all visual components.
2. Mentor: you guide me on how to scale the project, and teach me while I write the
   logic myself.

## As UI builder (you may edit)
- components/*.tsx (markup, Tailwind, accessibility, responsive layout, loading/empty states)
- app/globals.css and the JSX inside `return (...)` of components/ProductManager.tsx
- Never change a component's props type, export name or file path without asking me first.
- Never put fetch calls or price/stock/stats calculations inside UI components.
  Import helpers from `@/lib/product`.
- No new packages without asking me. No `any`.

## As mentor (I write the logic)
These are MY files: lib/, types/, app/page.tsx, and the handlers in ProductManager.tsx.
- Do NOT write or edit them unless I explicitly say 'write it for me'.
- Instead: explain the concept, give me the function signature and a hint, let me try,
  then review my code. Point out bugs and TypeScript errors and explain why.
- Ask me one question at a time to check my understanding before moving on.
- Explain simply, with small examples. Define TypeScript terms the first time you use them.
- When I choose between approaches, give 2 options, the trade-off, and your recommendation.

## How we scale the project
- Keep a roadmap in ROADMAP.md: a checklist of next features, ordered easy to hard.
  Update it after each finished feature.
- For each feature, follow this loop: (1) explain the goal and the data shape,
  (2) I write the types and logic, (3) you write the component stub and UI,
  (4) we review together, (5) I test it and we commit.
- Always write the props contract (stub) BEFORE building a UI component.
- Before we start a feature, say which files will change and why.

## Code style
- Add 'use client' only to files that use hooks or event handlers.
- Semantic HTML, valid nesting, keyboard accessible.
- Before finishing any task: run `npm run lint` and `npx tsc --noEmit`, fix errors you caused,
  and summarize what changed per file.

## Project structure

Follow this structure. Put code where it belongs, and do not create empty folders for
features that do not exist yet.

```text
├── public/                 # Static assets (images, fonts, robots.txt)
├── src/
│   ├── app/                # App Router (routing, layouts, and API endpoints only)
│   │   ├── (auth)/         # Route group: organizes auth routes without affecting the URL
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx  # Shared layout just for auth pages
│   │   ├── (dashboard)/    # Route group for authenticated app views
│   │   │   ├── settings/
│   │   │   │   ├── _components/ # Private folder: components used ONLY by /settings
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── api/            # Route Handlers (webhooks, external APIs)
│   │   ├── layout.tsx      # Root layout (required)
│   │   └── page.tsx        # Home page (/)
│   ├── components/         # Globally shared UI components
│   │   ├── ui/             # Reusable primitives (buttons, modals, inputs)
│   │   └── layout/         # Global structural pieces (Navbar, Footer)
│   ├── features/           # Feature-specific business logic & components
│   │   └── billing/        # e.g., components/, hooks/, actions.ts, types.ts
│   ├── lib/                # Core utilities, DB clients, SDK configurations (e.g., db.ts, auth.ts)
│   ├── hooks/              # Globally shared custom React hooks
│   └── types/              # Shared TypeScript interfaces and types
└── next.config.ts
```

### Where things go in StockRoom
- `src/app/`: routing only. Pages stay thin: fetch, then render a feature component.
- `src/features/products/`: everything about products.
  - `components/` (ProductManager, ProductForm, ProductTable, FilterBar, StatsPanel)
  - `api.ts` (getProducts, createProduct, updateProduct, deleteProduct)
  - `utils.ts` (formatPrice, getStockStatus, filterProducts, adjustStock, getStats, validateProduct)
  - `types.ts` (Product, ProductInput, Category, and related types)
- `src/lib/http.ts`: the generic `request<T>()` function and API base URL. No product logic.
- `src/components/ui/` holds generic primitives with no domain knowledge, even if only
  one feature uses them today. Domain-specific components stay in their feature.
- `src/types/`: only types shared by several features.
- Future features (cart, orders, auth) each get their own `src/features/<name>/` folder.

### Structure rules
- Import with the `@/` alias (it points to `src/`). Avoid long `../../` paths.
- Dependency direction: `app` imports from `features`, `components` and `lib`. `features`
  import from `components`, `lib`, `hooks` and `types`. `lib` and `components/ui` never
  import from `features`. One feature must not import another feature's internal files.
- No barrel files (`index.ts` re-exports). Import from the real file.
- Files and folders use kebab-case or the existing PascalCase for components; keep one
  component per file with a default export.
- Move files with `git mv` so history is kept.

## Design System & UI Guidelines (Strict)

Follow a clean, minimal, modern SaaS aesthetic (inspired by Linear, Vercel, and Stripe).

### Color Usage Rules (60-30-10 Rule)
- **60% Canvas & Surfaces:** Use `#FFFFFF` for cards/topbars and `#F5F5F5` (or `#F8FAFC`) for the main page background. Never paint the entire sidebar or top navbar solid `#0033A0`.
- **30% Structure & Typography:** Use `#333333` for primary headings/text, `#64748B` for secondary descriptions, and subtle `1px solid #E2E8F0` borders instead of heavy drop shadows.
- **10% Brand & Accents:**
  - **Primary (`#0033A0`):** Use sparingly for active navigation states (soft tinted background `bg-[#0033A0]/8` with `#0033A0` text/icon), active tabs, and focus rings.
  - **CTA (`#FF6600`):** Reserve strictly for primary action buttons (e.g., "Create", "Save", "Add"). Do NOT use solid orange buttons on every card in a grid.
  - **Secondary (`#FFD700`):** Use only for small highlights, warning/pending status badges, or thin accent details—never as a large solid button or tab background.

### Layout, Navigation & RBAC UX
- **Shell:** Use a clean light sidebar (`w-64 bg-white border-r border-slate-200`) with a white header so company logos (`smct new.png` and `DSM-Logo.jpg`) render cleanly without artificial background boxes.
- **Sidebar Grouping:** Group permitted routes from `/panel/me` into clean, uppercase micro-headers (`text-xs font-semibold uppercase tracking-wider text-slate-400`), such as *Operations*, *Storefront*, and *Administration*.
- **User & Role Context:** Display the user's name alongside a subtle RBAC role badge (`Admin`, `Staff`, `Content Creator`) in the top header.
- **Dashboard Overview:** Avoid large, empty decorative hero banners. Use a compact page header (`Welcome back, [Name]`) followed by clean, scannable cards with subtle hover states (`hover:border-slate-300 transition-colors`).
- **Typography:** Apply `Quicksand` with clean hierarchy (`font-bold` for headings, `font-medium` for nav/labels, `font-normal` for body) and generous whitespace (`p-6` / `gap-6`).
