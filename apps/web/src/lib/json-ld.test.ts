import { describe, expect, it } from 'vitest'
import { Products } from '@/src/lib/products'
import {
  buildItemListJsonLd,
  buildOrganizationJsonLd,
  buildProductJsonLd,
} from '@/src/lib/json-ld'

describe('json-ld', () => {
  it('builds organization schema', () => {
    const data = buildOrganizationJsonLd()
    expect(data['@type']).toBe('Organization')
    expect(data.name).toBeTruthy()
  })

  it('builds item list schema', () => {
    const data = buildItemListJsonLd(Products)
    expect(data['@type']).toBe('ItemList')
    expect(data.itemListElement).toHaveLength(Products.length)
  })

  it('builds product schema', () => {
    const product = Products[0]
    expect(product).toBeDefined()
    const data = buildProductJsonLd(product!)
    expect(data['@type']).toBe('Product')
    expect(data.offers.priceCurrency).toBe('KRW')
  })
})
