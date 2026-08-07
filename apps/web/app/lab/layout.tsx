import Link from 'next/link'
import type { ReactNode } from 'react'

type LabLayoutProps = {
  children: ReactNode
}

export default function LabLayout({ children }: LabLayoutProps) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-ink/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/lab" className="font-semibold text-accent">
            Lab
          </Link>
          <Link href="/" className="text-sm text-ink/70 hover:text-ink">
            Shop home
          </Link>
        </div>
      </header>
      {children}
    </div>
  )
}
