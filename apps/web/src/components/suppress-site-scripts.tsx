'use client'

import { useLayoutEffect } from 'react'
import {
  useSiteScriptsPolicy,
  type SiteScriptsSuppressReason,
} from '@/src/components/site-scripts-policy'

type SuppressSiteScriptsProps = {
  reason: SiteScriptsSuppressReason
}

export function SuppressSiteScripts({ reason }: SuppressSiteScriptsProps) {
  const { suppress, clear } = useSiteScriptsPolicy()

  useLayoutEffect(() => {
    suppress(reason)
    return () => {
      clear()
    }
  }, [reason, suppress, clear])

  return (
    <span
      hidden
      data-testid="site-scripts-suppress"
      data-site-scripts-suppress={reason}
    />
  )
}
