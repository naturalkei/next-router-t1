# Next.js App Router Error & 404 Lab — Wrap-up Report

> **Draft** · next-router-t1 lab project  
> Arc: monorepo scaffold → R1–R8 / S1–S10 measurements → `data-error-boundary` script suppression  
> Stack: Next.js 16 (App Router), Turborepo, Playwright  
> Code samples are excerpts from real repo paths

---

## 1. Why we ran this lab

In e-commerce, 404 / 500 / segment errors are not “just swap the UI.”  
Search engines, social crawlers, and internal monitors read **head signals before the human UI**. Vague failure metadata lets dead product URLs linger in the index, get shared with the same title/OG as a live catalog page, or burn crawl budget when `status` / `robots` disagree.

So the starting point was not only UI recovery, but **declaring error pages as errors—clearly—from an SEO perspective**.

- **Does the layout stay, or is the whole document replaced?** Shell vs document swap also changes the DOM and script scope crawlers see  
- **How clearly and reliably can we set `metadata` / `robots` / `title` on failure surfaces?** This is the SEO core  
  - Pair **HTTP 404** with `robots: noindex` (or equivalent) so the URL is explicitly “not for indexing”  
  - Keep title / description / OG in a **failure context** (`Product not found`, etc.) so they do not blend with live product/list meta  
  - When nested `not-found` **title overrides are unreliable** (finding R3), compensate with noindex + a visible H1  
  - `error.tsx` cannot use the Metadata API (R1)—still signal failure with at least a React `<title>`  
- **Should ads, analytics, Organization JSON-LD, and GTM events still load on failure?** This is an **operational cost issue you cannot ignore**  
  - Recent **AI bots / crawlers** hammer missing URLs, broken deep links, and generated paths until 404/error surfaces are not “occasional”—they are a **large share of traffic**  
  - If every one of those hits fires GA/GTM `page_view`, ad pixels, and commerce tags, you waste **tag-server / CMP / third-party spend plus app CPU and bandwidth** on dead URLs  
  - Pollution is not only money: fake bot page_views and conversion noise warp analytics and SEO/growth decisions  
  - Turning off unnecessary ad scripts and GTM events on error pages is not a nice-to-have—it is **baseline defense in the bot-traffic era (cost + data quality)**  

The cost of fuzzy 404 meta in one line:

> When a dead URL looks like a live page, search results, share cards, and sitemap strategy fail together.  
> **Clear error-page metadata is SEO infrastructure, not UX garnish.**

The one-line goal in `docs/plan.md` points at the same axis:

> Practice and research **how to structure metadata and layouts for error pages** on Next.js v16.

We put a simple dummy storefront (`(shop)`) next to intentional failure routes (`/lab`) and locked special-file boundaries and SEO behavior with Playwright.  
On product 404, for example, we declare **failure-only metadata**:

```tsx
// apps/web/app/(shop)/products/not-found.tsx (excerpt)
export const metadata: Metadata = {
  title: 'Product not found',
  description: 'The requested product does not exist in the dummy catalog.',
  robots: {
    index: false,
    follow: false,
  },
}
```

“Keep the shop shell on screen, but make head read as an error”—that split is also why `data-error-boundary` (script suppression) fits later. Shell UX and SEO/tracking signals must not share one switch.

---

## 2. What the original plan fixed in place

### 2.1 Research questions (R1–R8)

| ID | Core question |
| --- | --- |
| R1 | Because `error.tsx` is a Client Component, can it not export `metadata`? |
| R2 | Does `global-error` replace the root layout and need its own `html` / `body`? |
| R3 | Is nested `not-found` metadata trustworthy under `notFound()`? |
| R4 | How does experimental `global-not-found` behave on unmatched URLs? |
| R5 | Does same-segment `error.tsx` catch layout throws? |
| R6 | On product `notFound()`, does the shop shell (header/footer) stay? |
| R7 | On error/404, load GA / pixel / JSON-LD—or suppress? |
| R8 | How should not-found HTTP status align with `robots`? |

The late-stage R7 policy in the plan reads:

```markdown
# docs/plan.md (R7 excerpt)
Policy: mount SiteScripts in (shop)/layout.tsx after footer.
Happy path → RENDERED;
when html[data-error-boundary] is set → SUPPRESSED.
Outside shop shell → SiteScripts tree absent.
```

### 2.2 Scenario matrix (S1–S10)

Happy SEO (S1), product 404 (S2), unmatched (S3), page/layout errors (S4–S5), nested/catch-all 404 (S6–S7), metadata failure (S8), **ads/analytics (S9)**, globalNotFound flag (S10).

**S9 / R7** became the late spine of the lab: freeze the policy for “does tracking still run on failure?” and prove it with a debug UI and e2e.

### 2.3 How we worked

Every feature, doc, and research task went Issue → issue branch → verify → squash PR.  
Cursor rules (Conventional Commits, issue workflow, StandardJS style) kept history readable.

---

## 3. Implementation arc (high level)

### 3.1 Foundation

- Turborepo + pnpm + `apps/web` (Next 16) + Tailwind v4 + ESLint flat + Vitest + Playwright  
- Shop shell: home / product list / detail + dummy data  
- SEO baseline: `metadataBase`, robots, sitemap, JSON-LD, GA4 stub  

### 3.2 Error / 404 surfaces and lab routes

- Root / nested `error` · `not-found` · `global-error` · `global-not-found`  
- Under `/lab`: throw / `notFound()` / catch-all / metadata failure  
- S1–S10 Playwright suite → `docs/research/findings.md` · ADR  

### 3.3 Early practical takeaways

1. **Catalog 404** UX favors nested `not-found` + a kept shop layout. But **SEO is metadata, not the shell**—set `robots: noindex` and failure-only title/description; do not trust nested title merge alone.  
2. **`global-error`** replaces the whole document. Local CSS and `<title>` are required (stable since 13.1).  
3. **`global-not-found` is still experimental on Next 16.** Enable `experimental.globalNotFound` deliberately.  
4. Segment `error` **does not catch same-folder layout throws**.  
5. From `global-not-found`, **`next/link` soft navigation fails to remount the app**—a hard `<a>` is safer.

Measured fix—unmatched CTA is document navigation, not soft Link:

```tsx
// apps/web/app/global-not-found.tsx (excerpt)
<html
  lang="ko"
  {...{ [ERROR_BOUNDARY_ATTR]: ErrorBoundaryKind.GlobalNotFound }}
>
  <body>
    {/* ... */}
    <a href="/" data-testid="not-found-home">
      Return home
    </a>
  </body>
</html>
```

The flag is explicit to match the docs:

```ts
// apps/web/next.config.ts (excerpt)
const nextConfig: NextConfig = {
  experimental: {
    // Still experimental in Next.js 16
    globalNotFound: true,
  },
  // ...
}
```

---

## 4. The leftover from R7: where do scripts live?

| Attempt | Idea | Limit |
| --- | --- | --- |
| Always in root layout | Scripts survive layout-preserving 404/error | Conflicts with “suppress on failure” |
| Happy-path **pages** only | Natural drop when the page slot swaps | Conflicts with “after footer” shared placement |
| Layout + **suppress context** | Shared placement + opt-out | Easy to forget on every failure surface |
| Layout + **`data-error-boundary`** | Document signal drives suppress | **Final choice** |

Final placement is simple: `SiteScripts` **after** the shop footer.

```tsx
// apps/web/app/(shop)/layout.tsx
export default function ShopLayout({ children }: ShopLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
      <SiteScripts />
    </div>
  )
}
```

The sentence we want in production:

> **This view is a user-error (or failure) surface.**  
> So do not turn on unnecessary tracking or marketing scripts.

`data-error-boundary` is that sentence left in the DOM.

---

## 5. `data-error-boundary` — purpose and design

### 5.1 Purpose (one line)

**Any page can be marked as a user-error surface; consumers find that markup and exception-handle unnecessary scripts easily.**

It is not tied only to special file names. Checkout failure or maintenance notices can raise the same attribute and `SiteScripts` stays quiet under one rule.  
When AI bots flood 404s, that one rule becomes an **ops lever to batch-block tag/event calls on dead URLs**—cheaper and less error-prone than scattering GTM conditions per page.

### 5.2 Value system (constants)

```ts
// apps/web/src/lib/error-boundary.ts
export const ERROR_BOUNDARY_ATTR = 'data-error-boundary'

export const ErrorBoundaryKind = {
  GlobalError: 'global-error',
  GlobalNotFound: 'global-not-found',
  Error: 'error',
  NotFound: 'not-found',
} as const
```

The attribute lives on the document root (`<html>`).  
`document.documentElement.getAttribute(...)` is a direct root handle, not a tree walk—essentially O(1).

```ts
// apps/web/src/components/site-scripts.tsx
function readErrorBoundaryKind() {
  return document.documentElement.getAttribute(ERROR_BOUNDARY_ATTR)
}
```

### 5.3 Where and how we mark

| Surface | Owns `<html>`? | How we mark |
| --- | --- | --- |
| `global-error` / `global-not-found` | Yes | JSX: `<html data-error-boundary="…">` |
| Segment `error` / `not-found` | No | `DocumentErrorBoundaryMarker` → `document.documentElement` (+ mirror on `<main>`) |

**Globals** — owning the document means the attribute is present in SSR HTML (see `global-not-found` above).

**Segments** — they cannot replace root `<html>`, so the marker sets/clears the attribute while mounted:

```tsx
// apps/web/src/components/document-error-boundary-marker.tsx (core)
export function DocumentErrorBoundaryMarker({ kind }: DocumentErrorBoundaryMarkerProps) {
  useLayoutEffect(() => {
    const html = document.documentElement
    html.setAttribute(ERROR_BOUNDARY_ATTR, kind)
    return () => {
      if (html.getAttribute(ERROR_BOUNDARY_ATTR) === kind) {
        html.removeAttribute(ERROR_BOUNDARY_ATTR)
      }
    }
  }, [kind])

  return (
    <span
      hidden
      data-testid="error-boundary-marker"
      {...{ [ERROR_BOUNDARY_ATTR]: kind }}
    />
  )
}
```

Product 404 usage:

```tsx
// apps/web/app/(shop)/products/not-found.tsx (excerpt)
export default function ProductsNotFound() {
  return (
    <main
      className="..."
      {...{ [ERROR_BOUNDARY_ATTR]: ErrorBoundaryKind.NotFound }}
    >
      <DocumentErrorBoundaryMarker kind={ErrorBoundaryKind.NotFound} />
      <h1>Product not found</h1>
      {/* shop shell (header/footer) stays in layout */}
    </main>
  )
}
```

### 5.4 What the script side does

`SiteScripts` reads the attribute and, when present, does not mount analytics / Organization JSON-LD.  
The separate suppress context is gone—**one failure mark** is the single signal.

```tsx
// apps/web/src/components/site-scripts.tsx (core gate)
export function SiteScripts() {
  const [gateReady, setGateReady] = useState(false)
  const [boundaryKind, setBoundaryKind] = useState<string | null>(null)

  useLayoutEffect(() => {
    setGateReady(true)
    const html = document.documentElement
    const sync = () => {
      setBoundaryKind(readErrorBoundaryKind())
    }
    sync()

    const observer = new MutationObserver(sync)
    observer.observe(html, {
      attributes: true,
      attributeFilter: [ERROR_BOUNDARY_ATTR],
    })

    return () => observer.disconnect()
  }, [])

  const suppressed = boundaryKind != null
  const scriptsMounted = gateReady && !suppressed

  return (
    <div data-testid="site-scripts-root" data-site-scripts-status={suppressed ? 'suppressed' : 'rendered'}>
      {scriptsMounted
        ? (
            <>
              <OrganizationJsonLdStub />
              <AnalyticsStub />
            </>
          )
        : null}
      {/* debug aside: RENDERED | SUPPRESSED + reason */}
    </div>
  )
}
```

Notes:

- `gateReady` reduces eager stub injection before the first client layout pass  
- `MutationObserver` keeps suppress in sync if the marker sets the attribute slightly later  
- On global failure the shop layout is gone—so scripts are **absent**, not merely suppressed—yet `html[data-error-boundary]` remains for other tools  

---

## 6. What we measured (S9 lens)

| Path | Document signal | SiteScripts |
| --- | --- | --- |
| `/products/1` | none | `RENDERED` — stubs load |
| `/products/999` | `not-found` | `SUPPRESSED` — no stubs, shop shell kept |
| `/products/boom` | `error` | `SUPPRESSED` — no stubs, shop shell kept |
| `/lab/...` errors | outside shop tree | no SiteScripts debug tree |
| `/this-does-not-exist` | `global-not-found` | no SiteScripts tree + hard home CTA |

Policy, code, and tests speak the same language:

```ts
// apps/web/e2e/analytics.spec.ts (excerpt)
test('product not-found suppresses SiteScripts via data-error-boundary', async ({ page }) => {
  await page.goto('/products/999')
  await expect(page.locator('html')).toHaveAttribute('data-error-boundary', 'not-found')
  await expect(page.getByTestId('site-scripts-debug-status')).toHaveText('SUPPRESSED')
  await expect(page.getByTestId('site-scripts-debug-reason')).toHaveText(
    'data-error-boundary=not-found',
  )
  await expect(page.locator('script#ga4-stub')).toHaveCount(0)
})

test('shop happy path renders SiteScripts after footer', async ({ page }) => {
  await page.goto('/products/1')
  await expect(page.getByTestId('site-scripts-debug-status')).toHaveText('RENDERED')
  await expect(page.locator('script#ga4-stub')).toHaveAttribute('data-analytics', 'ga4-stub')
})
```

---

## 7. Why this pattern helps in production

1. **Visible intent** — “error surface” lives in the DOM.  
2. **Unified script exception handling + cost defense** — even with GA/GTM/pixel in the layout, the mark turns them off. Under bot-driven 404 floods, **blocking unnecessary ads/events is required ops-cost work**, not optional polish.  
3. **Shell UX ≠ tracking policy** — keep header/footer on 404; kill GA.  
4. **Extensible** — business failure UIs join via the same attribute, not only Next special files.  
5. **Lab record** — R1–R8, experimental caveats, and hard-nav notes stay in findings/ADR.

Checklist when adding a new failure surface:

```tsx
// When adding a new “user error” surface
<main {...{ [ERROR_BOUNDARY_ATTR]: ErrorBoundaryKind.NotFound /* or Error */ }}>
  <DocumentErrorBoundaryMarker kind={ErrorBoundaryKind.NotFound} />
  {/* UI */}
</main>
```

Shared `SiteScripts` does not need edits.

---

## 8. Caveats that remain

- **`global-not-found` is still experimental on Next 16.**  
- Segment markers are **client-applied**—`useLayoutEffect` + `gateReady` help, but design for possible stubs on the first SSR byte.  
- Nested `not-found` **title overrides** are version-sensitive → lean on `robots: noindex` + visible H1.  
- The debug panel is for research—strip it behind a build flag in production.

---

## 9. Closing

This repo is not a pretty error-file gallery. It is a lab that wires  
**App Router failure boundaries × SEO × layout × tracking** into one line.

Answers to plan R7 / R8:

> Failure views declare themselves with **clear SEO meta** (status / robots / failure-context title)—“not for index/share / this is an error”—  
> leave **`data-error-boundary` on the document** as a user-error surface mark,  
> and let shared scripts **exception-handle off that markup** consistently.  
> Keeping the shop shell is a UX choice; search and tracking signals come from **head and document attributes**.

Document map:

| Doc | Role |
| --- | --- |
| `docs/plan.md` | Original plan, scenarios, policy |
| `docs/research/findings.md` | R1–R8 / S1–S10 measurements |
| `docs/research/adr-error-metadata-structure.md` | Recommended tree, markers, SiteScripts rules |
| `docs/report/` (this post) | Lab wrap-up blog draft |

Key implementation files:

| Path | Role |
| --- | --- |
| `apps/web/src/lib/error-boundary.ts` | Attribute name + kind constants |
| `apps/web/src/components/document-error-boundary-marker.tsx` | Segment → `html` marking |
| `apps/web/src/components/site-scripts.tsx` | After-footer scripts + suppress gate |
| `apps/web/app/(shop)/layout.tsx` | Shell + `SiteScripts` placement |
| `apps/web/e2e/analytics.spec.ts` | S9 regression |

Next: split this draft into a short production checklist and a deeper implementation piece (debug UI / Observer).

---

*Draft: next-router-t1 lab wrap-up · English · includes code samples*
