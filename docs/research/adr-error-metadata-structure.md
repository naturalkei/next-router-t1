# ADR: Recommended error & metadata structure

## Status

Accepted (based on `docs/research/findings.md`, Next.js 16.3.0 sample) — updated for layout-level SiteScripts + suppress gate

## Context

E-commerce App Router apps need consistent SEO on happy paths and predictable UX/SEO on 404/500, without leaking root-layout assumptions into document-replacement boundaries. Tracking scripts should live in a shared shell position (after footer) while still supporting exception handling on nested failure surfaces.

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
    layout.tsx            # header/footer + SiteScriptsPolicyProvider + SiteScripts (after footer)
    products/
      error.tsx           # SuppressSiteScripts reason="error"
      not-found.tsx       # SuppressSiteScripts reason="not-found" + robots noindex
      [id]/page.tsx      # notFound() / intentional boom throw
```

### Metadata policy

| Surface | Approach |
| --- | --- |
| Happy paths | `metadata` / `generateMetadata` on page + layout merge |
| Segment 404 UI | Export `robots: { index: false }` on `not-found.tsx`; **do not depend on title override** for nested `notFound()` |
| `error.tsx` / `global-error.tsx` | React `<title>`; no Metadata API |
| Unmatched URL | Explicitly choose root `not-found` **or** `global-not-found`; verify behavior per Next version before release |

### Analytics / JSON-LD

* Mount Organization JSON-LD + analytics stubs via **`SiteScripts` in `(shop)/layout.tsx` after `SiteFooter`** (shared near-body-end placement).
* On shop nested failure surfaces, mount **`SuppressSiteScripts`** from `not-found.tsx` / `error.tsx` so the layout-owned scripts are **exception-handled** (not injected) while the debug window remains visible.
* Debug window (`data-testid="site-scripts-debug"`) shows `RENDERED` vs `SUPPRESSED` and the reason — research UX for S9/R7.
* When the shop layout is not in the tree (`/lab/*`, `global-error`, `global-not-found`), SiteScripts (and the debug window) are absent entirely.
* Escape links from `global-not-found` must use **hard navigation** (`<a href>`). Soft `next/link` updates the URL without remounting the App Router tree.

### Testing

* Playwright matrix S1–S10 under `apps/web/e2e/`
* S9 asserts debug status + script presence/absence
* Always run `e2e:prod` for error boundaries
* Document deviations in `docs/research/` rather than forcing brittle title assertions

## Consequences

* Catalog 404 UX stays on-brand (shop shell) with an explicit tracking suppress path.
* Nested not-found SEO titles may fall back to root defaults — compensate with visible H1 + noindex.
* Adding `global-not-found.tsx` is a product decision, not a free default, on Next 16.3.
* Layout-owned scripts need an explicit suppress signal; page-slot replacement alone is not enough.
