# next-router-t1

Monorepo for researching how to structure metadata and layouts for error and 404 pages on Next.js v16 App Router.

See [`docs/plan.md`](docs/plan.md) for the full plan.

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

All work follows GitHub Issue → issue branch → verification → PR (squash merge). (`.cursor/rules/github-issue-workflow.mdc`)
