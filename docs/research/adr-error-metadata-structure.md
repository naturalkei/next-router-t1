# ADR: Recommended error & metadata structure

## Status

Accepted (based on `docs/research/findings.md`, Next.js 16.3.0 sample)

## Context

E-commerce App Router apps need consistent SEO on happy paths and predictable UX/SEO on 404/500, without leaking root-layout assumptions into document-replacement boundaries.

## Decision

### Directory pattern

```text
app/
  layout.tsx              # metadataBase, title.template, org JSON-LD, analytics
  error.tsx               # client; <title> only; retry CTA
  global-error.tsx        # own html/body + globals.css + <title>
  not-found.tsx           # root fallback UI + robots noindex (when used)
  # Prefer omitting global-not-found.tsx unless multi-root-layout needs it.
  # If present on Next 16.3, unmatched routes may use it automatically.
  (shop)/
    layout.tsx            # header/footer shell
    products/
      error.tsx
      not-found.tsx       # product-context copy + robots noindex
      [id]/page.tsx      # notFound() / intentional throw for labs only
```

### Metadata policy

| Surface | Approach |
| --- | --- |
| Happy paths | `metadata` / `generateMetadata` on page + layout merge |
| Segment 404 UI | Export `robots: { index: false }` on `not-found.tsx`; **do not depend on title override** for nested `notFound()` |
| `error.tsx` / `global-error.tsx` | React `<title>`; no Metadata API |
| Unmatched URL | Explicitly choose root `not-found` **or** `global-not-found`; verify behavior per Next version before release |

### Analytics / JSON-LD

* Keep GA stubs and Organization JSON-LD in **root layout** so segment errors/404s that preserve layout still load them.
* Accept that `global-error` / `global-not-found` **skip** those scripts — do not assume page_view parity.

### Testing

* Playwright matrix S1–S10 under `apps/web/e2e/`
* Always run `e2e:prod` for error boundaries
* Document deviations in `docs/research/` rather than forcing brittle title assertions

## Consequences

* Catalog 404 UX stays on-brand (shop shell).
* Nested not-found SEO titles may fall back to root defaults — compensate with visible H1 + noindex.
* Adding `global-not-found.tsx` is a product decision, not a free default, on Next 16.3.
