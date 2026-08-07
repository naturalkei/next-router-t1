import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Lab metadata',
  description: 'Baseline lab metadata page for comparison.',
}

export default function LabMetadataPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Lab metadata</h1>
      <p className="text-ink/75">Static metadata export for the lab baseline.</p>
    </main>
  )
}
