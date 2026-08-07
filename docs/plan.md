# next.js app router practice

Practice and research project for **how to structure metadata and layouts when handling error pages** on Next.js v16.

Built around a simple e-commerce sample site, with both happy-path and intentional failure routes, to verify behavior, SEO, and layout boundaries of special files (`error` / `not-found` / `global-error` / `global-not-found`).

## Goals

* Empirically document **whether layouts wrap** and **how far metadata is supported** for each App Router special file.
* In an e-commerce context, observe how 404 / 500 / segment errors affect **header, footer, ad scripts, and JSON-LD**.
* Document reusable **directory structure, meta strategy, and test checklists** for production use.

## Research questions

| ID | Question | How to verify |
| --- | --- | --- |
| R1 | Because `error.tsx` is a Client Component, can it not export `metadata` / `generateMetadata`? Is React `<title>` the alternative? | `/lab/error/*` + head snapshot |
| R2 | Does `global-error.tsx` replace the root layout and therefore need its own `<html>` / `<body>`? What about global CSS, fonts, and theme? | Trigger `/lab/global-error` |
| R3 | When do root / nested `not-found.tsx` `metadata` · `generateMetadata` apply? (including nested + `notFound()`) | `/lab/not-found/*` |
| R4 | With `global-not-found` (experimental since 15.4 — **still experimental in Next 16**), what are metadata and layout for unmatched URLs? Can `<html data-error-boundary>` be mirrored on segment `error` / `not-found`? | Non-existent URL + document attribute checks |
| R5 | Does a segment `error.tsx` fail to catch errors from the same-segment `layout.tsx`? | layout throw vs page throw |
| R6 | On product detail `notFound()`, does the parent layout (header/footer) stay, while title/robots are overridden? | `/products/[id]` missing ID |
| R7 | On error/404 pages, should GA4 / ecommerce pixel / Organization JSON-LD load with the shell, or skip? **Policy:** mount `SiteScripts` in `(shop)/layout.tsx` **after footer**. Happy path → **RENDERED**; when `html[data-error-boundary]` is set (via `DocumentErrorBoundaryMarker` on segment error/not-found) → **SUPPRESSED**. Outside shop shell (`/lab/*`, `global-error`, `global-not-found`) → SiteScripts tree absent. | Script + debug-window checks on S1·S2·S9 vs S3·S4·S5 |
| R8 | Under streaming responses, how should not-found HTTP status (200 vs 404) align with SEO (`robots`)? | response status + meta robots |

## Project defaults

* node.js v24
* next.js v16
* turborepo
* pnpm package manager
* tailwindcss v4
  * CSS-first setup (`@import "tailwindcss"`, `@theme`, etc.) — CSS entry instead of `tailwind.config.js`
  * Next.js integration: `@tailwindcss/postcss` (PostCSS plugin)
  * Global styles: `apps/web/app/globals.css`
  * `global-error` / `global-not-found` bypass the root layout; import `globals.css` in those files when verifying whether styles still apply
* eslint v9
  * Follow https://github.com/naturalkei/vrt-starter-r1 template config
  * https://github.com/naturalkei/vrt-starter-r1/blob/main/eslint.config.ts
  * no-semi, single quote, `@stylistic/eslint-plugin` formatter
* naming convention
  * Literal constants: `UPPER_SNAKE_CASE`
  * Object constants: `PascalCase`
* test tooling
  * Unit/integration: vitest
  * E2E: Playwright (`@playwright/test`)
* TypeScript (strict)
* App package path example: `apps/web` (turborepo monorepo)
* Conventional Commits (section below)
* Workflow: GitHub Issue → issue branch → implement & verify → PR merge (section below; same as `.cursor/rules`)

### Conventional Commits

Format: `<type>(optional-scope): <description>`

| type | Use for |
| --- | --- |
| `feat` | Features, routes, UI |
| `fix` | Bug fixes |
| `docs` | plan, research, README |
| `style` | Formatting only (no behavior change) |
| `refactor` | Structure change with same behavior |
| `test` | vitest / Playwright |
| `chore` | Tooling, dependencies, config |
| `ci` | CI workflows |
| `perf` | Performance |

* description: imperative mood, no trailing period (e.g. `add shop product list`)
* scope examples: `web`, `e2e`, `lab`, `seo`, `turbo`
* Issue links: `Closes #N` when done, `Refs #N` for partial work
* Merge to `main` with **squash** so history stays Conventional Commit–shaped

```text
feat(web): add product detail not-found metadata
fix(e2e): assert nested 404 title override
docs: add playwright e2e scenarios to plan
chore(turbo): scaffold pnpm workspace
```

### GitHub Issue workflow

Do not commit directly to `main` without an issue. Cursor rule: `.cursor/rules/github-issue-workflow.mdc`.

```text
Create issue (gh) → issue branch → implement & commit → verify (lint/vitest/e2e) → PR → squash merge → issue close
```

| Step | Command / action |
| --- | --- |
| 1. Issue | `gh issue create --title "<type>: <summary>" --body "..."` |
| 2. Branch | `gh issue develop N --checkout` (fallback: `git checkout -b <type>/N-slug`) |
| 3. Implement | Conventional Commits + `Closes #N` / `Refs #N` |
| 4. Verify | lint / vitest / Playwright for the change scope |
| 5. PR & merge | `gh pr create` → `gh pr merge --squash` |

Implementation phases (Scaffold → Research) also **split into separate issues** and follow this workflow.

### Reference: Next.js v16 special-file assumptions (research starting point)

| File | Role | metadata API | Layout |
| --- | --- | --- | --- |
| `error.tsx` | Segment runtime error boundary (Client) | Unsupported → React `<title>`, etc. | **Same-segment layout kept** (layout’s own errors bubble up) |
| `global-error.tsx` | Root layout/template errors (Client) — **stable since 13.1** | Unsupported → React `<title>` | **Replaces** root layout; own `html`/`body` required; set `data-error-boundary="global-error"` on `<html>` |
| `not-found.tsx` | `notFound()` / (root fallback when global-not-found unused) | `metadata` / `generateMetadata` allowed (measure nested support) | **Nearest layout tree kept**; mark via `DocumentErrorBoundaryMarker` (cannot own `<html>`) |
| `global-not-found.tsx` | Unmatched global 404 — **experimental since 15.4, still experimental in Next 16** | `metadata` supported | Normal render **skipped**, own `html`/`body`; set `data-error-boundary="global-not-found"` on `<html>` |

> `globalNotFound` requires `next.config` `experimental.globalNotFound: true` per docs. This project enables the flag and keeps on/off notes in research. Soft `Link` from `global-not-found` is unreliable — use hard `<a>`.
>
> **`data-error-boundary`:** globals declare it on `<html>`; segment `error` / `not-found` use a client marker on `document.documentElement` (+ optional surface root attribute).

## Monorepo structure (draft)

```text
.
├── .cursor/
│   └── rules/               # Cursor project rules (alwaysApply)
│       ├── github-issue-workflow.mdc
│       ├── conventional-commits.mdc
│       └── code-style.mdc
├── apps/
│   └── web/                 # next.js app (App Router)
│       ├── app/
│       ├── e2e/             # Playwright specs
│       │   ├── helpers/
│       │   └── *.spec.ts
│       └── playwright.config.ts
├── packages/
│   ├── eslint-config/       # shared flat config (vrt-starter-r1 style)
│   ├── typescript-config/
│   └── ui/                  # shared UI (optional)
├── docs/
│   ├── plan.md              # this document
│   └── research/            # research notes (written after runs)
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## Sample product content

Simple e-commerce site using dummy images and data services.

### Main site (product routes)

| Path | Description | metadata / SEO |
| --- | --- | --- |
| `/` | Welcome / home | Default title template, OG |
| `/products` | Product listing | List SEO, ItemList JSON-LD |
| `/products/[id]` | Product detail (exists / missing) | Product JSON-LD; `notFound()` when missing |
| `/robots.txt` | robots | `app/robots.ts` |
| `/sitemap.xml` | sitemap | `app/sitemap.ts` |

### Cross-cutting concerns

* SEO meta (`metadata` / `generateMetadata`, `metadataBase`, `title.template`)
* JSON-LD scripts (Organization / Product / BreadcrumbList)
* Ad scripts (GA4, ecommerce pixel, etc.) — shared in `(shop)/layout.tsx` **after footer**; **exception-handled when `html[data-error-boundary]` is present** (SiteScripts observes the attribute); debug window shows `RENDERED` vs `SUPPRESSED`
* Shared layout: header / footer / navigation / SiteScripts

## Test route layout

Research-only routes live under `/lab`, separate from product routes, so experimental throws / `notFound()` stay safe.

### A. Product scenarios

| Path | How to trigger | Expected observations |
| --- | --- | --- |
| `/products` | Happy path | layout + list metadata |
| `/products/1` | Existing dummy ID | Product metadata + JSON-LD |
| `/products/999` | Missing ID → `notFound()` | nested not-found UI, 404 meta, shell kept, SiteScripts **SUPPRESSED** |
| `/products/boom` | throw in page | Nearest `error.tsx`, layout kept, SiteScripts **SUPPRESSED** |

### B. Layout · error boundaries (`/lab`)

```text
app/
├── layout.tsx                 # root: html/body, default metadata (no analytics / org JSON-LD)
├── error.tsx                  # root segment error
├── global-error.tsx           # root layout failure; html[data-error-boundary=global-error]
├── not-found.tsx              # root 404 (+ unmatched when global-not-found unused); DocumentErrorBoundaryMarker
├── global-not-found.tsx       # experimental unmatched 404; html[data-error-boundary=global-not-found]
├── (shop)/
│   ├── layout.tsx             # header/footer + SiteScripts (after footer; respects data-error-boundary)
│   ├── page.tsx               # /
│   └── products/
│       ├── layout.tsx
│       ├── page.tsx
│       ├── not-found.tsx      # product-context 404 UI + metadata
│       ├── error.tsx
│       └── [id]/
│           └── page.tsx
└── lab/
    ├── layout.tsx             # lab-only nav / copy
    ├── page.tsx               # scenario index
    ├── error-page/
    │   └── page.tsx           # page throw → lab or root error.tsx
    ├── error-layout/
    │   ├── layout.tsx         # layout throw
    │   └── page.tsx           # whether layout errors bubble to parent error / global-error
    ├── nested/
    │   ├── layout.tsx
    │   ├── error.tsx          # nested error boundary
    │   ├── not-found.tsx      # nested not-found + metadata
    │   ├── page.tsx
    │   ├── missing/
    │   │   └── page.tsx       # calls notFound()
    │   └── boom/
    │       └── page.tsx       # throw
    ├── catch-all/
    │   ├── not-found.tsx
    │   └── [...slug]/
    │       └── page.tsx       # always notFound() — force nested 404 match pattern
    └── metadata/
        ├── page.tsx           # baseline happy-path metadata
        └── broken/
            └── page.tsx       # generateMetadata failure / throw behavior
```

### C. Scenario matrix

| Scenario | Example URL | Trigger | What to check |
| --- | --- | --- | --- |
| S1 happy SEO | `/`, `/products/1` | — | title template merge, OG, JSON-LD |
| S2 product 404 | `/products/999` | `notFound()` | UI, status, robots, layout (header) kept |
| S3 unmatched | `/this-does-not-exist` | route miss | global-not-found (experimental); `html[data-error-boundary]`; hard home CTA |
| S4 page error | `/lab/nested/boom` | throw in page | nested `error.tsx`, layout kept, `<title>` |
| S5 layout error | `/lab/error-layout` | throw in layout | parent `error` / `global-error`, html redefined |
| S6 nested 404 meta | `/lab/nested/missing` | `notFound()` | whether nested `not-found` metadata applies |
| S7 catch-all 404 | `/lab/catch-all/any/path` | catch-all → `notFound()` | per-segment 404 UI forced |
| S8 meta failure | `/lab/metadata/broken` | `generateMetadata` throw | fallback / error boundary relationship |
| S9 ads · analytics | S1·S2 + boom vs S3·S4·S5 | — | shop layout: debug `RENDERED` on happy path; debug `SUPPRESSED` + `data-error-boundary=…` on product 404/error; no SiteScripts tree outside shop shell |
| S10 globalNotFound flag | S3 + config | experimental (still in Next 16) | docs vs measured; flag on in this lab |

### D. Automated tests

#### vitest (unit / integration)

* Unit: dummy product service, metadata helpers, JSON-LD builders
* Integration (where practical): `generateMetadata` return values, `notFound` branch logic

#### Playwright E2E

Automatically verify S1–S10 in the browser. Head (meta), HTTP status, layout presence, and CTAs are core E2E assertions.

**Setup**

| Item | Detail |
| --- | --- |
| Location | `apps/web/e2e/` (recommended) |
| Config | `playwright.config.ts` — start `next dev` or `next start` via `webServer` |
| Base URL | `http://127.0.0.1:3000` (overridable via env) |
| Projects | chromium first (extend to firefox/webkit if needed) |
| Helpers | `e2e/helpers/seo.ts` — extract title / meta robots / OG / JSON-LD |
| Selector convention | `data-testid` (`site-header`, `site-footer`, `error-retry`, `not-found-home`, etc.) |
| Script stubs | Mark GA4/pixel with `data-analytics="ga4-stub"` etc.; assert load only |

**Spec layout**

```text
e2e/
├── helpers/
│   ├── seo.ts              # getTitle, getMeta, getJsonLd, getRobots
│   └── layout.ts           # expectShopShell / expectNoShopShell
├── shop.seo.spec.ts        # S1
├── shop.not-found.spec.ts  # S2
├── unmatched.spec.ts       # S3, S10
├── lab.error.spec.ts       # S4, S5
├── lab.not-found.spec.ts   # S6, S7
├── lab.metadata.spec.ts    # S8
└── analytics.spec.ts       # S9
```

**Per-scenario E2E assertions**

| Scenario | Spec | Main assertions |
| --- | --- | --- |
| S1 happy SEO | `shop.seo.spec.ts` | `/`·`/products/1` — `response.ok()`, title template, OG, Product/ItemList JSON-LD, header/footer present |
| S2 product 404 | `shop.not-found.spec.ts` | `/products/999` — status 404 (or documented streaming behavior), not-found UI, `robots` noindex (after policy), shop shell kept |
| S3 unmatched | `unmatched.spec.ts` | `/this-does-not-exist` — root / global not-found UI·title, whether layout is skipped; hard home CTA remounts shop welcome |
| S4 page error | `lab.error.spec.ts` | `/lab/nested/boom` — error UI, nested layout kept, `<title>` (or alternative), `retry` click recovery |
| S5 layout error | `lab.error.spec.ts` | `/lab/error-layout` — parent error or `global-error` UI, own `html`/`body`, no shop shell |
| S6 nested 404 meta | `lab.not-found.spec.ts` | `/lab/nested/missing` — whether nested not-found title/description override parent |
| S7 catch-all 404 | `lab.not-found.spec.ts` | `/lab/catch-all/any/path` — segment not-found UI match |
| S8 meta failure | `lab.metadata.spec.ts` | `/lab/metadata/broken` — whether error boundary engages, fallback title |
| S9 ads · analytics | `analytics.spec.ts` | `/products/1`: debug RENDERED + stubs; `/products/999` + boom: `html[data-error-boundary]` + debug SUPPRESSED; lab/unmatched: no debug tree |
| S10 globalNotFound | `unmatched.spec.ts` | Compare S3 with `experimental.globalNotFound` on/off via env/project (separate config or tag) |

**Shared checklist** (apply only relevant items per spec)

* [ ] HTTP status
* [ ] `<title>` / meta description / robots
* [ ] Open Graph
* [ ] JSON-LD present or absent
* [ ] Shared layout (header/footer) rendered
* [ ] Ad script load
* [ ] `retry()` / home CTA
* [ ] (errors) no sensitive details in production messages — run separately under `next start`

**Commands**

```bash
pnpm --filter web e2e          # headed=false by default
pnpm --filter web e2e:ui       # Playwright UI mode
pnpm --filter web e2e:prod     # build + next start (status/SEO measurement)
```

**Caveats**

* Streaming not-found status (200 vs 404) may differ from docs; assertions follow **expected values recorded in research notes**, not soft-fail guesses.
* `global-error` exposure in dev can vary by version; re-check under `e2e:prod`.
* S10 may need two app boots for the config flag → Playwright projects `global-not-found-on` / `off`, or manual research + minimal smoke.

## Implementation phases

Each phase is a **separate GitHub issue + issue branch + PR (squash merge)**.

1. **Scaffold** — turborepo + pnpm + `apps/web` (next 16) + tailwindcss v4 (`@tailwindcss/postcss`) + eslint flat config + vitest + Playwright
2. **Shop shell** — root layout, (shop) layout, home / product list / detail + dummy data (Tailwind utilities for UI)
3. **SEO baseline** — `metadataBase`, robots, sitemap, JSON-LD, GA4 stub
4. **Error surfaces** — root/nested `error` · `not-found` · `global-error` · (optional) `global-not-found`
5. **Lab routes** — routes from the matrix above + scenario index page
6. **Playwright E2E** — helpers + S1–S10 specs, `e2e` / `e2e:prod` scripts
7. **Research notes** — record R1–R8 / S1–S10 results in `docs/research/` (including E2E failures and deltas)
8. **Recommended structure** — fold production directory/metadata guidance into the plan or a separate ADR

## Deliverables

* Working e-commerce sample + `/lab` experiment routes
* Playwright E2E suite (S1–S10) + SEO/layout helpers
* `docs/research/*.md` — measured results per scenario
* Recommended pattern summary (e.g. shop-layout-preserving nested not-found + `robots: noindex`; layout-level `SiteScripts` after footer suppressed by `data-error-boundary` + debug window; global-error uses `<title>` only)
* Cursor rules (issue workflow · Conventional Commits · code style)

## Out of scope (initial)

* Real checkout / auth / CMS
* Live GA4·pixel account wiring (use stub / mock)
* i18n multi root layouts (re-check `global-not-found` in phase 2 if needed)
* Design-system depth
* Visual regression (Percy/Chromatic, etc.) — Playwright screenshots only if minimally needed
