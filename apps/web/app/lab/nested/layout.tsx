import type { ReactNode } from 'react'

type NestedLabLayoutProps = {
  children: ReactNode
}

export default function NestedLabLayout({ children }: NestedLabLayoutProps) {
  return (
    <div data-testid="lab-nested-shell" className="mx-auto max-w-5xl px-6 py-8">
      <p className="mb-6 text-sm uppercase tracking-[0.2em] text-accent">Nested lab shell</p>
      {children}
    </div>
  )
}
