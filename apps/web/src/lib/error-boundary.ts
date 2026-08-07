export const ERROR_BOUNDARY_ATTR = 'data-error-boundary'

export const ErrorBoundaryKind = {
  GlobalError: 'global-error',
  GlobalNotFound: 'global-not-found',
  Error: 'error',
  NotFound: 'not-found',
} as const

export type ErrorBoundaryKind
  = (typeof ErrorBoundaryKind)[keyof typeof ErrorBoundaryKind]
