import type { ReactNode } from 'react'
import { SiteFooter } from '@/src/components/site-footer'
import { SiteHeader } from '@/src/components/site-header'
import { SiteScripts } from '@/src/components/site-scripts'
import { SiteScriptsPolicyProvider } from '@/src/components/site-scripts-policy'

type ShopLayoutProps = {
  children: ReactNode
}

export default function ShopLayout({ children }: ShopLayoutProps) {
  return (
    <SiteScriptsPolicyProvider>
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <SiteScripts />
      </div>
    </SiteScriptsPolicyProvider>
  )
}
