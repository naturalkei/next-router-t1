# next.js app router practice

next.js v16 기준 **에러 페이지 처리 시 metadata 구성과 레이아웃을 어떻게 구조화할지** 구현·리서치하기 위한 프로젝트.

심플한 e커머스 샘플 사이트를 기반으로, 정상 라우트와 의도적 실패 라우트를 함께 두고 특수 파일(`error` / `not-found` / `global-error` / `global-not-found`)의 동작·SEO·레이아웃 경계를 검증한다.

## 목표

* App Router 특수 파일별 **레이아웃 포함 여부**와 **metadata 지원 범위**를 실측으로 정리한다.
* e커머스 맥락에서 404 / 500 / 세그먼트 에러가 **헤더·푸터·광고 스크립트·JSON-LD**에 미치는 영향을 확인한다.
* 실무에서 재사용 가능한 **디렉터리 구조·메타 전략·테스트 체크리스트**를 문서화한다.

## 리서치 질문

| ID | 질문 | 검증 수단 |
| --- | --- | --- |
| R1 | `error.tsx`는 Client Component라 `metadata` / `generateMetadata`를 export할 수 없는가? 대안은 `<title>`인가? | `/lab/error/*` + head 스냅샷 |
| R2 | `global-error.tsx`는 root layout을 대체하므로 자체 `<html>` / `<body>`가 필요한가? 글로벌 CSS·폰트·테마는? | `/lab/global-error` 유도 |
| R3 | root / nested `not-found.tsx`의 `metadata` · `generateMetadata`는 언제 적용되는가? (nested + `notFound()` 포함) | `/lab/not-found/*` |
| R4 | `global-not-found` (experimental) 활성화 시 unmatched URL의 metadata·레이아웃은? | 존재하지 않는 URL |
| R5 | 세그먼트 `error.tsx`는 동일 세그먼트 `layout.tsx` 에러를 잡지 못하는가? | layout throw vs page throw |
| R6 | 상품 상세에서 `notFound()` 호출 시 parent layout(헤더/푸터)은 유지되고 title/robots는 덮어씌워지는가? | `/products/[id]` 미존재 ID |
| R7 | 에러·404 페이지에서 GA4 / ecommerce pixel / JSON-LD는 로드·발화해야 하는가, 억제해야 하는가? | 스크립트 로드 여부 확인 |
| R8 | streaming 응답에서 not-found HTTP status(200 vs 404)와 SEO(`robots`)는 어떻게 맞춰야 하는가? | response status + meta robots |

## 프로젝트 사전 정의

* node.js v24
* next.js v16
* turborepo
* pnpm package manager
* tailwindcss v4
  * CSS-first 설정 (`@import "tailwindcss"`, `@theme` 등) — `tailwind.config.js` 대신 CSS 진입점 사용
  * Next.js 연동: `@tailwindcss/postcss` (PostCSS 플러그인)
  * 글로벌 스타일: `apps/web/app/globals.css`
  * `global-error` / `global-not-found`는 root layout을 우회하므로, 필요 시 해당 파일에서 `globals.css`를 직접 import해 스타일 유지 여부를 검증
* eslint v9
  * https://github.com/naturalkei/vrt-starter-r1 템플릿 프로젝트의 설정 참고
  * https://github.com/naturalkei/vrt-starter-r1/blob/main/eslint.config.ts
  * no-semi, single quote, `@stylistic/eslint-plugin` 포매터 사용
* naming convention
  * literal 상수 `UPPER_SNAKE_CASE`
  * object 상수 `PascalCase`
* test 도구
  * 단위/통합: vitest
  * E2E: Playwright (`@playwright/test`)
* 타입스크립트 사용 (strict)
* 앱 패키지 경로 예시: `apps/web` (turborepo monorepo)
* Conventional Commits (아래 절)
* 작업 흐름: GitHub Issue → 이슈 브랜치 → 구현·검증 → PR 병합 (아래 절, `.cursor/rules`와 동일)

### Conventional Commits

형식: `<type>(optional-scope): <description>`

| type | 용도 |
| --- | --- |
| `feat` | 기능·라우트·UI 추가 |
| `fix` | 버그 수정 |
| `docs` | plan, research, README |
| `style` | 포맷만 (동작 변경 없음) |
| `refactor` | 동작 동일 구조 변경 |
| `test` | vitest / Playwright |
| `chore` | 툴링, 의존성, 설정 |
| `ci` | CI 워크플로 |
| `perf` | 성능 |

* description: 명령형·마침표 없음 (예: `add shop product list`)
* scope 예: `web`, `e2e`, `lab`, `seo`, `turbo`
* 이슈 연결: 완료 시 `Closes #N`, 부분 작업은 `Refs #N`
* `main` 병합은 **squash** 하여 히스토리를 Conventional Commit에 맞춤

```text
feat(web): add product detail not-found metadata
fix(e2e): assert nested 404 title override
docs: add playwright e2e scenarios to plan
chore(turbo): scaffold pnpm workspace
```

### GitHub Issue 기반 작업 시나리오

모든 작업은 이슈 없이 `main`에 직접 커밋하지 않는다. Cursor 규칙: `.cursor/rules/github-issue-workflow.mdc`.

```text
이슈 생성 (gh) → 이슈 브랜치 → 구현·커밋 → 검증 (lint/vitest/e2e) → PR → squash merge → 이슈 close
```

| 단계 | 명령 / 행동 |
| --- | --- |
| 1. 이슈 | `gh issue create --title "<type>: <요약>" --body "..."` |
| 2. 브랜치 | `gh issue develop N --checkout` (불가 시 `git checkout -b <type>/N-slug`) |
| 3. 구현 | Conventional Commits + `Closes #N` / `Refs #N` |
| 4. 검증 | 변경 범위에 맞는 lint / vitest / Playwright |
| 5. PR·병합 | `gh pr create` → `gh pr merge --squash` |

구현 단계(Scaffold → Research)도 **단계마다 이슈를 쪼개** 위 시나리오로 진행한다.

### 참고: Next.js v16 특수 파일 전제 (리서치 시작점)

| 파일 | 역할 | metadata API | 레이아웃 |
| --- | --- | --- | --- |
| `error.tsx` | 세그먼트 runtime error boundary (Client) | 미지원 → React `<title>` 등 | **동일 세그먼트 layout 유지** (layout 자체 에러는 상위로) |
| `global-error.tsx` | root layout/template 에러 (Client) | 미지원 → React `<title>` | root layout **대체**, 자체 `html`/`body` 필수 |
| `not-found.tsx` | `notFound()` / (root면) unmatched | `metadata` / `generateMetadata` 가능 (nested 포함 여부 실측) | **가까운 layout 트리 유지** |
| `global-not-found.tsx` | unmatched 전역 404 (experimental) | `metadata` 지원 | 정상 렌더 **스킵**, 자체 `html`/`body` |

> `globalNotFound`는 `next.config`의 `experimental.globalNotFound: true` 필요. 본 프로젝트에서 on/off 비교 시나리오를 둔다.

## 모노레포 구조 (초안)

```text
.
├── .cursor/
│   └── rules/               # Cursor 프로젝트 규칙 (alwaysApply)
│       ├── github-issue-workflow.mdc
│       ├── conventional-commits.mdc
│       └── code-style.mdc
├── apps/
│   └── web/                 # next.js app (App Router)
│       ├── app/
│       ├── e2e/             # Playwright 스펙
│       │   ├── helpers/
│       │   └── *.spec.ts
│       └── playwright.config.ts
├── packages/
│   ├── eslint-config/       # flat config 공유 (vrt-starter-r1 스타일)
│   ├── typescript-config/
│   └── ui/                  # 공통 UI (선택)
├── docs/
│   ├── plan.md              # 본 문서
│   └── research/            # 리서치 결과 메모 (실행 후 작성)
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## 프로젝트 샘플 콘텐츠

더미 이미지 및 데이터 서비스를 활용한 심플한 e커머스 사이트.

### 주요 사이트 (프로덕트 라우트)

| 경로 | 설명 | metadata / SEO |
| --- | --- | --- |
| `/` | 웰컴 / 홈 | 기본 title template, OG |
| `/products` | 상품 전시 리스트 | 리스트 SEO, ItemList JSON-LD |
| `/products/[id]` | 상품 상세 (존재/미존재) | Product JSON-LD, 미존재 시 `notFound()` |
| `/robots.txt` | robots | `app/robots.ts` |
| `/sitemap.xml` | sitemap | `app/sitemap.ts` |

### 공통 관심사

* SEO 메타 (`metadata` / `generateMetadata`, `metadataBase`, `title.template`)
* JSON-LD 메타 스크립트 (Organization / Product / BreadcrumbList)
* 광고 스크립트 (GA4, e커머스 pixel 등) — root layout vs 에러 경계에서의 로드 정책
* 공유 레이아웃: 헤더 / 푸터 / 네비게이션

## 프로젝트 테스트 라우트 구성

리서치 전용 네임스페이스는 `/lab` 아래로 모은다. 프로덕트 라우트와 분리해 실험용 throw / `notFound()`를 안전하게 둔다.

### A. 프로덕트 시나리오

| 경로 | 유도 방법 | 기대 관찰 |
| --- | --- | --- |
| `/products` | 정상 | layout + 리스트 metadata |
| `/products/1` | 존재하는 더미 ID | Product metadata + JSON-LD |
| `/products/999` | 없는 ID → `notFound()` | nested/root not-found UI, 404 meta, layout 유지 여부 |
| `/products/boom` | page에서 throw | 가까운 `error.tsx`, layout 유지, title 대안 |

### B. 레이아웃 · 에러 경계 (`/lab`)

```text
app/
├── layout.tsx                 # root: html/body, 기본 metadata, 광고 스크립트 정책
├── error.tsx                  # root segment error
├── global-error.tsx           # root layout 실패 대응
├── not-found.tsx              # root 404 (+ unmatched, global-not-found 미사용 시)
├── global-not-found.tsx       # experimental 비교용
├── (shop)/
│   ├── layout.tsx             # 헤더/푸터 (샵 셸)
│   ├── page.tsx               # /
│   └── products/
│       ├── layout.tsx
│       ├── page.tsx
│       ├── not-found.tsx      # 상품 맥락 404 UI + metadata
│       ├── error.tsx
│       └── [id]/
│           └── page.tsx
└── lab/
    ├── layout.tsx             # lab 전용 내비 / 설명
    ├── page.tsx               # 시나리오 인덱스
    ├── error-page/
    │   └── page.tsx           # page throw → lab 또는 root error.tsx
    ├── error-layout/
    │   ├── layout.tsx         # layout throw
    │   └── page.tsx           # layout 에러는 상위 error / global-error로 전파되는지
    ├── nested/
    │   ├── layout.tsx
    │   ├── error.tsx          # nested error boundary
    │   ├── not-found.tsx      # nested not-found + metadata
    │   ├── page.tsx
    │   ├── missing/
    │   │   └── page.tsx       # notFound() 호출
    │   └── boom/
    │       └── page.tsx       # throw
    ├── catch-all/
    │   ├── not-found.tsx
    │   └── [...slug]/
    │       └── page.tsx       # 항상 notFound() — nested 404 강제 매칭 패턴
    └── metadata/
        ├── page.tsx           # 정상 페이지 metadata 기준선
        └── broken/
            └── page.tsx       # generateMetadata 실패 / throw 시 동작
```

### C. 시나리오 매트릭스

| 시나리오 | URL 예시 | 트리거 | 확인할 것 |
| --- | --- | --- | --- |
| S1 정상 SEO | `/`, `/products/1` | — | title template merge, OG, JSON-LD |
| S2 상품 404 | `/products/999` | `notFound()` | UI, status, robots, layout(헤더) 유지 |
| S3 unmatched | `/this-does-not-exist` | 라우트 미매칭 | root not-found vs global-not-found |
| S4 page 에러 | `/lab/nested/boom` | throw in page | nested `error.tsx`, layout 유지, `<title>` |
| S5 layout 에러 | `/lab/error-layout` | throw in layout | 상위 `error` / `global-error`, html 재정의 |
| S6 nested 404 meta | `/lab/nested/missing` | `notFound()` | nested `not-found` metadata 적용 여부 |
| S7 catch-all 404 | `/lab/catch-all/any/path` | catch-all → `notFound()` | 세그먼트별 404 UI 강제 |
| S8 meta 실패 | `/lab/metadata/broken` | `generateMetadata` throw | fallback / error boundary 관계 |
| S9 광고·분석 | S2·S4·S5 | — | gtag/pixel 로드·page_view 억제 정책 |
| S10 globalNotFound flag | S3 + config on/off | experimental | 문서 vs 실측 차이 |

### D. 자동화 테스트

#### vitest (단위 / 통합)

* 단위: 더미 상품 서비스, metadata helper, JSON-LD builder
* 통합(가능 범위): `generateMetadata` 반환값, `notFound` 분기 로직

#### Playwright E2E

S1–S10을 브라우저에서 자동 검증한다. head(meta)·HTTP status·layout 존재·CTA는 E2E의 핵심 assertion이다.

**구성**

| 항목 | 내용 |
| --- | --- |
| 위치 | `apps/web/e2e/` (권장) |
| 설정 | `playwright.config.ts` — `webServer`로 `next dev` 또는 `next start` 기동 |
| 베이스 URL | `http://127.0.0.1:3000` (env로 오버라이드) |
| 프로젝트 | chromium 우선 (필요 시 firefox/webkit 확장) |
| 헬퍼 | `e2e/helpers/seo.ts` — title / meta robots / OG / JSON-LD 추출 |
| 선택자 규약 | `data-testid` (`site-header`, `site-footer`, `error-retry`, `not-found-home` 등) |
| 스크립트 stub | GA4/pixel은 `data-analytics="ga4-stub"` 등 마커로 로드 여부만 검증 |

**스펙 파일 구성**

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

**시나리오별 E2E assertion**

| 시나리오 | 스펙 | 주요 assertion |
| --- | --- | --- |
| S1 정상 SEO | `shop.seo.spec.ts` | `/`·`/products/1` — `response.ok()`, title template, OG, Product/ItemList JSON-LD, 헤더/푸터 존재 |
| S2 상품 404 | `shop.not-found.spec.ts` | `/products/999` — status 404(또는 문서화된 streaming 동작), not-found UI, `robots` noindex(정책 확정 후), 샵 셸 유지 |
| S3 unmatched | `unmatched.spec.ts` | `/this-does-not-exist` — root / global not-found UI·title, layout 스킵 여부 |
| S4 page 에러 | `lab.error.spec.ts` | `/lab/nested/boom` — error UI, nested layout 유지, `<title>`(또는 대안), `retry` 클릭 후 복구 시도 |
| S5 layout 에러 | `lab.error.spec.ts` | `/lab/error-layout` — 상위 error 또는 `global-error` UI, 자체 `html`/`body` 여부, 샵 셸 부재 |
| S6 nested 404 meta | `lab.not-found.spec.ts` | `/lab/nested/missing` — nested not-found title/description이 parent를 덮는지 |
| S7 catch-all 404 | `lab.not-found.spec.ts` | `/lab/catch-all/any/path` — 세그먼트 not-found UI 매칭 |
| S8 meta 실패 | `lab.metadata.spec.ts` | `/lab/metadata/broken` — error boundary 진입 여부, fallback title |
| S9 광고·분석 | `analytics.spec.ts` | S2·S4·S5에서 stub 스크립트 로드/미로드가 정책과 일치하는지 |
| S10 globalNotFound | `unmatched.spec.ts` | `experimental.globalNotFound` on/off를 환경·프로젝트로 분리해 S3와 비교 (별도 config 또는 tag) |

**공통 체크리스트** (각 스펙에서 해당 항목만 선택 적용)

* [ ] HTTP status
* [ ] `<title>` / meta description / robots
* [ ] Open Graph
* [ ] JSON-LD 존재 여부
* [ ] 공유 layout(헤더/푸터) 렌더 여부
* [ ] 광고 스크립트 로드 여부
* [ ] `retry()` / 홈 복귀 CTA
* [ ] (에러) production 메시지에 민감 정보 미노출 — `next start` 프로파일에서 별도 실행

**실행**

```bash
pnpm --filter web e2e          # headed=false 기본
pnpm --filter web e2e:ui       # Playwright UI mode
pnpm --filter web e2e:prod     # build + next start 기준 (status/SEO 실측)
```

**주의**

* streaming not-found의 status(200 vs 404)는 문서와 실측이 다를 수 있으므로, assertion은 soft-fail이 아니라 **연구 노트에 기록된 기대값**을 따른다.
* `global-error`는 개발 모드 노출 정책이 버전별로 다를 수 있어 `e2e:prod`에서 재검증한다.
* S10은 설정 플래그에 따라 앱을 두 번 기동해야 할 수 있다 → Playwright project `global-not-found-on` / `off` 또는 수동 리서치 + 최소 smoke.

## 구현 단계

각 단계는 **별도 GitHub 이슈 + 이슈 브랜치 + PR(squash merge)** 로 진행한다.

1. **Scaffold** — turborepo + pnpm + `apps/web` (next 16) + tailwindcss v4 (`@tailwindcss/postcss`) + eslint flat config + vitest + Playwright
2. **Shop shell** — root layout, (shop) layout, 홈 / 상품 리스트 / 상세 + 더미 데이터 (Tailwind 유틸리티로 UI)
3. **SEO baseline** — `metadataBase`, robots, sitemap, JSON-LD, GA4 stub
4. **Error surfaces** — root/nested `error` · `not-found` · `global-error` · (optional) `global-not-found`
5. **Lab routes** — 위 매트릭스 라우트 구현 및 시나리오 인덱스 페이지
6. **Playwright E2E** — 헬퍼 + S1–S10 스펙, `e2e` / `e2e:prod` 스크립트
7. **Research notes** — `docs/research/`에 R1–R8 / S1–S10 결과 기록 (E2E 실패·편차 포함)
8. **권장 구조 확정** — 실무용 디렉터리·metadata 가이드를 plan 또는 별도 ADR로 반영

## 산출물

* 동작하는 e커머스 샘플 + `/lab` 실험 라우트
* Playwright E2E 스위트 (S1–S10) + SEO/layout 헬퍼
* `docs/research/*.md` — 시나리오별 실측 결과
* 권장 패턴 요약 (예: 샵 layout 유지형 nested not-found + `robots: noindex`, global-error는 `<title>`만)
* Cursor 규칙 (이슈 워크플로 · Conventional Commits · 코드 스타일)

## 범위 밖 (초기)

* 실제 결제 / 인증 / CMS
* 실 GA4·pixel 계정 연동 (stub / mock으로 대체)
* i18n 다중 root layout (필요 시 phase 2에서 `global-not-found` 재검증)
* 디자인 시스템 고도화
* 시각 회귀(Percy/Chromatic 등) — Playwright 스크린샷은 필요 시 최소만
