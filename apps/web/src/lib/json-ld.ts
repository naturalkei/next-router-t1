import type { Product } from '@/src/lib/products'
import { SITE_NAME, SITE_URL } from '@/src/lib/site'

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
  }
}

export function buildItemListJsonLd(products: Product[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${SITE_URL}/products/${product.id}`,
      name: product.name,
    })),
  }
}

export function buildProductJsonLd(product: Product) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.imageUrl,
    sku: product.id,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'KRW',
      price: product.price,
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/products/${product.id}`,
    },
  }
}
