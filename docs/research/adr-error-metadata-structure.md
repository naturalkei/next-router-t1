# ADR: Recommended error & metadata structure

## Status

Accepted (based on `docs/research/findings.md`, Next.js 16.3.0 sample)

## Context

E-commerce App Router apps need consistent SEO on happy paths and predictable UX/SEO on 404/500, without leaking root-layout assumptions into document-replacement boundaries.

## Decision

### Directory pattern

```text
app/
  layout.tsx              # metadataBase, title.template only (no tracking scripts)
  error.tsx               # client; <title> only; retry CTA
  global-error.tsx        # own html/body + globals.css + <title>
  not-found.tsx           # root fallback UI + robots noindex (when used)
  # Prefer omitting global-not-found.tsx unless multi-root-layout needs it.
  # If present on Next 16.3, unmatched routes may use it automatically.
  (shop)/
    layout.tsx            # header/footer shell
    page.tsx              # SiteScripts (org JSON-LD + analytics stubs)
    products/
      page.tsx            # SiteScripts
      error.tsx
      not-found.tsx       # product-context copy + robots noindex
      [id]/page.tsx      # SiteScripts on success only; notFound() / boom throw
```

### Metadata policy

| Surface | Approach |
| --- | --- |
| Happy paths | `metadata` / `generateMetadata` on page + layout merge |
| Segment 404 UI | Export `robots: { index: false }` on `not-found.tsx`; **do not depend on title override** for nested `notFound()` |
| `error.tsx` / `global-error.tsx` | React `<title>`; no Metadata API |
| Unmatched URL | Explicitly choose root `not-found` **or** `global-not-found`; verify behavior per Next version before release |

### Analytics / JSON-LD

* **Suppress** GA stubs and Organization JSON-LD on 404 and segment server-error surfaces (project S9 / R7 goal).
* Mount them via page-level `SiteScripts` on happy-path shop pages only — **not** in root or shop layouts that wrap `error.tsx` / `not-found.tsx`.
* When `notFound()` or a page throw replaces the page slot, tracking scripts drop while the shop shell can remain.
* `global-error` / `global-not-found` already skip root layout children; page-level placement keeps segment 404/error consistent with that suppression.

### Testing

* Playwright matrix S1–S10 under `apps/web/e2e/`
* Always run `e2e:prod` for error boundaries
* Document deviations in `docs/research/` rather than forcing brittle title assertions

## Consequences

* Catalog 404 UX stays on-brand (shop shell).
* Nested not-found SEO titles may fall back to root defaults — compensate with visible H1 + noindex.
* Adding `global-not-found.tsx` is a product decision, not a free default, on Next 16.3.
