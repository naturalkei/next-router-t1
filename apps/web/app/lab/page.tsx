import Link from 'next/link'

const LabScenarios = [
  {
    href: '/lab/error-page',
    title: 'S4-ish page error',
    description: 'Throw inside a page under /lab',
  },
  {
    href: '/lab/error-layout',
    title: 'S5 layout error',
    description: 'Throw inside a nested layout (bubbles to parent error)',
  },
  {
    href: '/lab/nested/missing',
    title: 'S6 nested not-found metadata',
    description: 'notFound() with nested not-found.tsx metadata',
  },
  {
    href: '/lab/nested/boom',
    title: 'S4 nested page error',
    description: 'Throw inside nested segment with local error.tsx',
  },
  {
    href: '/lab/catch-all/any/path',
    title: 'S7 catch-all not-found',
    description: 'Catch-all route forces segment not-found',
  },
  {
    href: '/lab/metadata',
    title: 'Metadata baseline',
    description: 'Static lab metadata page',
  },
  {
    href: '/lab/metadata/broken',
    title: 'S8 generateMetadata failure',
    description: 'Throw from generateMetadata',
  },
] as const

export default function LabIndexPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-8 px-6 py-16">
      <div className="max-w-2xl space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">Lab scenarios</h1>
        <p className="text-ink/75">
          Intentional failure routes for App Router error and metadata research (S4–S8).
        </p>
      </div>
      <ul className="grid gap-4">
        {LabScenarios.map((scenario) => (
          <li key={scenario.href} className="border-b border-ink/10 pb-4">
            <Link href={scenario.href} className="space-y-1 hover:text-accent">
              <p className="font-medium">{scenario.title}</p>
              <p className="text-sm text-ink/65">{scenario.description}</p>
              <p className="font-mono text-xs text-ink/45">{scenario.href}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
