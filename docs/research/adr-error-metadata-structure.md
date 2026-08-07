# ADR: Recommended error & metadata structure

## Status

Accepted (based on `docs/research/findings.md`, Next.js 16.3.0 sample) — layout SiteScripts suppressed by `data-error-boundary`

## Context

E-commerce App Router apps need consistent SEO on happy paths and predictable UX/SEO on 404/500, without leaking root-layout assumptions into document-replacement boundaries. Tracking scripts should live in a shared shell position (after footer) while still supporting exception handling on nested failure surfaces.

## Decision

### Directory pattern

```text
app/
  layout.tsx              # metadataBase, title.template only (no tracking scripts)
  error.tsx               # client; <title>; DocumentErrorBoundaryMarker (kind=error)
  global-error.tsx        # own html/body + globals.css + <title>; html[data-error-boundary=global-error]
  not-found.tsx           # root fallback UI + robots noindex; DocumentErrorBoundaryMarker (kind=not-found)
  global-not-found.tsx    # experimental unmatched 404; html[data-error-boundary=global-not-found]
  # Keep global-not-found only when multi-root / research needs it; still experimental in Next 16.
  (shop)/
    layout.tsx            # header/footer + SiteScripts (after footer; watches html[data-error-boundary])
    products/
      error.tsx           # DocumentErrorBoundaryMarker kind=error
      not-found.tsx       # DocumentErrorBoundaryMarker kind=not-found + robots noindex
      [id]/page.tsx      # notFound() / intentional boom throw
```

### Metadata policy

| Surface | Approach |
| --- | --- |
| Happy paths | `metadata` / `generateMetadata` on page + layout merge |
| Segment 404 UI | Export `robots: { index: false }` on `not-found.tsx`; **do not depend on title override** for nested `notFound()` |
| `error.tsx` / `global-error.tsx` | React `<title>`; no Metadata API |
| Unmatched URL | Prefer root `not-found` for production simplicity; use experimental `global-not-found` only when multi-root layouts require it — enable `experimental.globalNotFound` and verify per Next version |

### `data-error-boundary`

* **Globals** (`global-error`, `global-not-found`): set `data-error-boundary` on the owned `<html>` (values `global-error` / `global-not-found`).
* **Segment** (`error`, `not-found`): cannot own `<html>`; use `DocumentErrorBoundaryMarker` to set/clear the same attribute on `document.documentElement`, and optionally mirror on the surface root (`<main>`).
* **SiteScripts** observes `html[data-error-boundary]` (MutationObserver) and **skips mounting** analytics / org JSON-LD while the attribute is set — single signal for failure surfaces.
* Use cases: CSS scoping, analytics suppress, Playwright assertions, debug tooling.

### Analytics / JSON-LD

* Mount Organization JSON-LD + analytics stubs via **`SiteScripts` in `(shop)/layout.tsx` after `SiteFooter`**.
* Exception handling: when `DocumentErrorBoundaryMarker` (or a global document) sets `data-error-boundary`, SiteScripts stays mounted for the debug window but **does not inject** stubs.
* Debug window shows `RENDERED` vs `SUPPRESSED` and `data-error-boundary=<kind>` — research UX for S9/R7.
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
* Layout-owned scripts suppress via `html[data-error-boundary]`; page-slot replacement alone is not enough.
