# Research findings — Next.js 16.3 App Router errors & metadata

Measured against `apps/web` with Playwright (`e2e` / `e2e:prod`) on 2026-08-07 (updated for `data-error-boundary` + Next 16 stability notes).

## Stability — global surfaces (Next.js 16)

| Convention | Introduced | Next.js 16.3 status | Notes |
| --- | --- | --- | --- |
| `error.js` | 13.0 | **Stable** | Segment error boundary (Client). |
| `global-error.js` | 13.1 | **Stable** | Replaces root layout; must define own `<html>` / `<body>`. |
| `not-found.js` | 13.0 | **Stable** | Segment / root `notFound()` UI; root also historically composed unmatched 404 with root layout. |
| `global-not-found.js` | **15.4 (experimental)** | **Still experimental** | Docs for 16.3 still label it experimental and require `experimental.globalNotFound: true`. Maintainer confirmation (Oct 2025): not stable yet. File presence alone can activate unmatched handling on 16.3 even before the flag; this lab now sets the flag explicitly. |

Sources: [not-found.js docs](https://nextjs.org/docs/app/api-reference/file-conventions/not-found), [error.js docs](https://nextjs.org/docs/app/api-reference/file-conventions/error), [discussion #85205](https://github.com/vercel/next.js/discussions/85205).

## `data-error-boundary` experiment

| Surface | Owns `<html>`? | How we mark | Result |
| --- | --- | --- | --- |
| `global-error` | Yes | `data-error-boundary="global-error"` on `<html>` | Works (SSR-visible on the replaced document). |
| `global-not-found` | Yes | `data-error-boundary="global-not-found"` on `<html>` | Works. |
| Segment `error.tsx` | No (inside root layout) | `DocumentErrorBoundaryMarker` sets the attribute on `document.documentElement` + mirror on `<main>` | Works after hydration / layout effect; attribute is client-applied. |
| Segment `not-found.tsx` | No | Same marker pattern | Works the same way. |

**Verdict:** Put the attribute on `<html>` only for document-replacement globals. For normal `error` / `not-found`, apply via a client marker on `document.documentElement` (and optionally on the surface root) — you cannot declare a second `<html>` from those files.

## R1–R8

| ID | Question | Finding |
| --- | --- | --- |
| R1 | Can `error.tsx` export `metadata` / `generateMetadata`? | **No.** Client Component only. Use React `<title>` inside the error UI (implemented in root/products/lab nested errors). |
| R2 | Does `global-error.tsx` replace root layout and need own `html`/`body`? | **Yes.** Must define document shell and import `globals.css` locally. Tailwind utilities work when CSS is imported in the file. Stable since 13.1. |
| R3 | Do nested `not-found.tsx` `metadata` exports apply when `notFound()` is thrown? | **Partially / unreliable for title.** UI from nested `not-found.tsx` renders (shop/lab shells preserved), and `robots` noindex often appears, but **document title frequently stays the root default** (`Next Router Lab`) for nested lab not-found via `notFound()`. Product nested not-found title appeared closer to expectations in some runs; treat title override as version-sensitive. |
| R4 | `global-not-found` unmatched behavior | Still **experimental** in Next 16. With file + `experimental.globalNotFound: true`, unmatched URLs render **Global not found**, status **404**, bypass shop layout. Soft `next/link` from this surface does not remount the app — use hard `<a href>`. |
| R5 | Does segment `error.tsx` catch same-segment layout errors? | **No.** `/lab/error-layout` layout throw bubbled to **root** `app/error.tsx` (“Something went wrong”), not a same-folder boundary. |
| R6 | Product `notFound()` — shell + metadata | `/products/999` → nested products not-found UI, **shop header/footer kept**, HTTP **404**, robots **noindex** present. |
| R7 | Analytics on error/404 | **Policy: layout mount + `data-error-boundary` gate.** `SiteScripts` lives in `(shop)/layout` after footer and watches `html[data-error-boundary]`. Happy path → debug `RENDERED` + stubs. Product 404/error → marker sets attribute → debug `SUPPRESSED` + no stubs (shell kept). Lab / `global-not-found` / `global-error` → no SiteScripts tree. |
| R8 | Streaming status for not-found | Observed **404** for `/products/999` and unmatched routes in both `next dev` and `next start` Playwright runs. |

## S1–S10 matrix

| Scenario | Result |
| --- | --- |
| S1 Normal SEO | Pass — title template, OG, Organization/ItemList/Product JSON-LD, robots/sitemap |
| S2 Product 404 | Pass — UI, 404, shop shell, noindex; `html[data-error-boundary=not-found]` via marker |
| S3 Unmatched | Pass — **global-not-found**; `html[data-error-boundary=global-not-found]`; hard home CTA remounts shop welcome |
| S4 Page error | Pass — nested `error.tsx`, shells preserved, retry CTA; document marker `error` |
| S5 Layout error | Pass — bubbles to root `error.tsx`; document marker `error` |
| S6 Nested 404 meta | Pass (UI/shell/robots); **title override not reliable** (R3) |
| S7 Catch-all 404 | Pass — segment not-found UI |
| S8 Meta failure | Pass — `generateMetadata` throw → root error boundary |
| S9 Analytics | Pass — shop debug `RENDERED` + stubs on happy path; debug `SUPPRESSED` + `data-error-boundary=…` on product 404/boom; no SiteScripts tree on lab errors / unmatched |
| S10 globalNotFound flag | Flag set explicitly in `next.config.ts`; still experimental per docs. File+flag path used for unmatched 404. |

## Practical takeaways

1. Prefer **segment `not-found.tsx` + shop layout** for catalog 404 UX; do not rely solely on nested title metadata.
2. Keep **`global-error.tsx`** as last resort with local CSS/`<title>` (stable API).
3. Treat **`global-not-found.tsx` as experimental** on Next 16 — enable the flag consciously; prefer a **hard `<a>`** for escape links.
4. Intentional throw routes need **`dynamic = 'force-dynamic'`** to avoid build prerender failures.
5. Use **`e2e:prod`** for error-boundary confidence (dev overlays can differ).
6. Prefer **layout-level `SiteScripts` after footer** that **suppress when `html[data-error-boundary]` is set** (via `DocumentErrorBoundaryMarker` on segment failure surfaces). Use the debug window to verify RENDERED vs SUPPRESSED.
7. Use **`data-error-boundary`** on global `<html>`; for segment surfaces, use **`DocumentErrorBoundaryMarker`** so the same document-level hook drives CSS/analytics/debug tools.
