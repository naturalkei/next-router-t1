import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  throw new Error('Intentional generateMetadata failure')
}

export default function BrokenMetadataPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <h1>Broken metadata page</h1>
    </main>
  )
}
