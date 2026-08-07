# next-router-t1

Next.js v16 App Router에서 에러·404 페이지의 metadata·레이아웃 구조를 리서치하는 모노레포입니다.

자세한 계획은 [`docs/plan.md`](docs/plan.md)를 참고하세요.

## Stack

- node.js v24 / pnpm / turborepo
- next.js v16 / tailwindcss v4
- eslint v9 (flat, no-semi, single quote)
- vitest / Playwright

## Commands

```bash
pnpm install
pnpm dev          # apps/web
pnpm build
pnpm lint
pnpm test
pnpm e2e
```

## Workflow

모든 작업은 GitHub Issue → 이슈 브랜치 → 검증 → PR(squash merge) 순서로 진행합니다. (`.cursor/rules/github-issue-workflow.mdc`)
