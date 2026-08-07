'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type SiteScriptsSuppressReason = 'not-found' | 'error'

type SiteScriptsPolicy = {
  suppressed: boolean
  reason: SiteScriptsSuppressReason | null
}

type SiteScriptsPolicyContextValue = SiteScriptsPolicy & {
  suppress: (reason: SiteScriptsSuppressReason) => void
  clear: () => void
}

const DEFAULT_POLICY: SiteScriptsPolicy = {
  suppressed: false,
  reason: null,
}

const SiteScriptsPolicyContext = createContext<SiteScriptsPolicyContextValue | null>(null)

export function SiteScriptsPolicyProvider({ children }: { children: ReactNode }) {
  const [policy, setPolicy] = useState<SiteScriptsPolicy>(DEFAULT_POLICY)

  const suppress = useCallback((reason: SiteScriptsSuppressReason) => {
    setPolicy({ suppressed: true, reason })
  }, [])

  const clear = useCallback(() => {
    setPolicy(DEFAULT_POLICY)
  }, [])

  const value = useMemo(
    () => ({
      ...policy,
      suppress,
      clear,
    }),
    [policy, suppress, clear],
  )

  return (
    <SiteScriptsPolicyContext.Provider value={value}>
      {children}
    </SiteScriptsPolicyContext.Provider>
  )
}

export function useSiteScriptsPolicy() {
  const context = useContext(SiteScriptsPolicyContext)
  if (!context) {
    throw new Error('useSiteScriptsPolicy must be used within SiteScriptsPolicyProvider')
  }
  return context
}
