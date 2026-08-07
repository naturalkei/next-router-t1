import type { ReactNode } from 'react'

export const dynamic = 'force-dynamic'

type ErrorLayoutProps = {
  children: ReactNode
}

export default function ErrorLayout({ children }: ErrorLayoutProps) {
  void children
  throw new Error('Intentional lab layout failure')
}
