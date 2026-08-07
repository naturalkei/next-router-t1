import Link from 'next/link'

export default function NestedLabPage() {
  return (
    <main className="space-y-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Nested lab</h1>
      <p className="text-ink/75">Use /missing or /boom children for failure cases.</p>
      <div className="flex gap-4 text-sm text-accent">
        <Link href="/lab/nested/missing">missing</Link>
        <Link href="/lab/nested/boom">boom</Link>
      </div>
    </main>
  )
}
