import type { ReactNode } from 'react'
import { SiteFooter } from '@/src/components/site-footer'
import { SiteHeader } from '@/src/components/site-header'

type ShopLayoutProps = {
  children: ReactNode
}

export default function ShopLayout({ children }: ShopLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  )
}
