import { describe, expect, it } from 'vitest'
import { formatPrice, getProduct, listProducts } from './products'

describe('products', () => {
  it('lists dummy catalog items', () => {
    expect(listProducts().length).toBeGreaterThan(0)
  })

  it('returns a product for an existing id', () => {
    expect(getProduct('1')?.name).toBe('Cedar Desk Lamp')
  })

  it('returns undefined for a missing id', () => {
    expect(getProduct('999')).toBeUndefined()
  })

  it('formats krw prices', () => {
    expect(formatPrice(89_000)).toContain('89')
  })
})
