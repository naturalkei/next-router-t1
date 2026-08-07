# Research findings — Next.js 16.3 App Router errors & metadata

Measured against `apps/web` with Playwright (`e2e` / `e2e:prod`) on 2026-08-07.

## R1–R8

| ID | Question | Finding |
| --- | --- | --- |
| R1 | Can `error.tsx` export `metadata` / `generateMetadata`? | **No.** Client Component only. Use React `<title>` inside the error UI (implemented in root/products/lab nested errors). |
| R2 | Does `global-error.tsx` replace root layout and need own `html`/`body`? | **Yes.** Must define document shell and import `globals.css` locally. Tailwind utilities work when CSS is imported in the file. |
| R3 | Do nested `not-found.tsx` `metadata` exports apply when `notFound()` is thrown? | **Partially / unreliable for title.** UI from nested `not-found.tsx` renders (shop/lab shells preserved), and `robots` noindex often appears, but **document title frequently stays the root default** (`Next Router Lab`) for nested lab not-found via `notFound()`. Product nested not-found title appeared closer to expectations in some runs; treat title override as version-sensitive. |
| R4 | `global-not-found` unmatched behavior | With `app/global-not-found.tsx` present on **Next.js 16.3.0**, unmatched URLs (`/this-does-not-exist`) rendered **Global not found** with its metadata **even without** setting `experimental.globalNotFound: true` in `next.config`. Status **404**. Bypasses shop layout. **`next/link` soft navigation from this surface does not remount the app** — use a hard `<a href>` (or remove the file and rely on root `not-found.tsx`). |
| R5 | Does segment `error.tsx` catch same-segment layout errors? | **No.** `/lab/error-layout` layout throw bubbled to **root** `app/error.tsx` (“Something went wrong”), not a same-folder boundary. |
| R6 | Product `notFound()` — shell + metadata | `/products/999` → nested products not-found UI, **shop header/footer kept**, HTTP **404**, robots **noindex** present. |
| R7 | Analytics on error/404 | **Policy: layout mount + exception gate.** `SiteScripts` lives in `(shop)/layout` after footer. Happy path → debug `RENDERED` + stubs. Product 404/error → `SuppressSiteScripts` → debug `SUPPRESSED` + no stubs (shell kept). Lab / `global-not-found` / `global-error` → no SiteScripts tree. |
| R8 | Streaming status for not-found | Observed **404** for `/products/999` and unmatched routes in both `next dev` and `next start` Playwright runs. |

## S1–S10 matrix

| Scenario | Result |
| --- | --- |
| S1 Normal SEO | Pass — title template, OG, Organization/ItemList/Product JSON-LD, robots/sitemap |
| S2 Product 404 | Pass — UI, 404, shop shell, noindex |
| S3 Unmatched | Pass — renders **global-not-found** (see R4), not root `not-found.tsx`; home CTA uses hard navigation to remount shop welcome |
| S4 Page error | Pass — nested `error.tsx`, shells preserved, retry CTA |
| S5 Layout error | Pass — bubbles to root `error.tsx` |
| S6 Nested 404 meta | Pass (UI/shell/robots); **title override not reliable** (R3) |
| S7 Catch-all 404 | Pass — segment not-found UI |
| S8 Meta failure | Pass — `generateMetadata` throw → root error boundary |
| S9 Analytics | Pass — shop debug `RENDERED` + stubs on happy path; debug `SUPPRESSED` + no stubs on product 404/boom; no SiteScripts tree on lab errors / unmatched |
| S10 globalNotFound flag | **Surprise:** file presence alone activated global unmatched handling on 16.3; flag-off comparison needs removing the file or explicit config matrix in a follow-up |

## Practical takeaways

1. Prefer **segment `not-found.tsx` + shop layout** for catalog 404 UX; do not rely solely on nested title metadata.
2. Keep **`global-error.tsx`** as last resort with local CSS/`<title>`.
3. Treat **`global-not-found.tsx` as active** once the file exists on this Next version — verify before shipping. Prefer a **hard `<a>`** for escape links; soft `Link` will not remount the root app tree from this document.
4. Intentional throw routes need **`dynamic = 'force-dynamic'`** to avoid build prerender failures.
5. Use **`e2e:prod`** for error-boundary confidence (dev overlays can differ).
6. Prefer **layout-level `SiteScripts` after footer** plus an explicit **`SuppressSiteScripts` gate** on nested 404/error when suppression is required but the shop shell must remain. Use the debug window to verify RENDERED vs SUPPRESSED.
