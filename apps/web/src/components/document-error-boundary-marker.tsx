'use client'

import { useLayoutEffect } from 'react'
import {
  ERROR_BOUNDARY_ATTR,
  type ErrorBoundaryKind,
} from '@/src/lib/error-boundary'

type DocumentErrorBoundaryMarkerProps = {
  kind: ErrorBoundaryKind
}

/**
 * Segment `error` / `not-found` render inside root `<html>`, so they cannot
 * declare the document element. Mirror the global convention by setting
 * `data-error-boundary` on `document.documentElement` while the surface is mounted.
 */
export function DocumentErrorBoundaryMarker({ kind }: DocumentErrorBoundaryMarkerProps) {
  useLayoutEffect(() => {
    const html = document.documentElement
    html.setAttribute(ERROR_BOUNDARY_ATTR, kind)
    return () => {
      if (html.getAttribute(ERROR_BOUNDARY_ATTR) === kind) {
        html.removeAttribute(ERROR_BOUNDARY_ATTR)
      }
    }
  }, [kind])

  return (
    <span
      hidden
      data-testid="error-boundary-marker"
      {...{ [ERROR_BOUNDARY_ATTR]: kind }}
    />
  )
}
