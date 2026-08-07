export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-4 px-6">
      <p className="text-sm uppercase tracking-[0.2em] text-accent">
        next-router-t1
      </p>
      <h1 className="text-4xl font-semibold tracking-tight">
        App Router practice scaffold
      </h1>
      <p className="max-w-prose text-lg text-ink/80">
        Turborepo monorepo with Next.js 16, Tailwind CSS v4, Vitest, and Playwright is ready.
        Shop routes and lab scenarios come in later issues.
      </p>
    </main>
  )
}
