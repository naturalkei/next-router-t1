import type { MetadataRoute } from 'next'
import { listProducts } from '@/src/lib/products'
import { SITE_URL } from '@/src/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const productEntries = listProducts().map((product) => ({
    url: `${SITE_URL}/products/${product.id}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/products`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...productEntries,
  ]
}
