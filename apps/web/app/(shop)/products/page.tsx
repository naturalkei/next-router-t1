import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { JsonLd } from '@/src/components/json-ld'
import { SiteScripts } from '@/src/components/site-scripts'
import { buildItemListJsonLd } from '@/src/lib/json-ld'
import { formatPrice, listProducts } from '@/src/lib/products'

export const metadata: Metadata = {
  title: 'Products',
  description: 'Browse the dummy product catalog for App Router SEO experiments.',
  openGraph: {
    title: 'Products',
    description: 'Browse the dummy product catalog for App Router SEO experiments.',
    url: '/products',
  },
}

export default function ProductsPage() {
  const products = listProducts()

  return (
    <>
      <SiteScripts />
      <JsonLd data={buildItemListJsonLd(products)} />
      <main className="mx-auto max-w-5xl px-6 py-16">
        <div className="mb-10 max-w-2xl space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight">Products</h1>
          <p className="text-ink/75">
            Dummy catalog powered by a local product service.
          </p>
        </div>

        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <li key={product.id} className="space-y-3">
              <Link href={`/products/${product.id}`} className="block space-y-3">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  width={800}
                  height={800}
                  className="aspect-square w-full object-cover"
                />
                <div className="space-y-1">
                  <h2 className="text-lg font-medium">{product.name}</h2>
                  <p className="text-sm text-ink/70">{formatPrice(product.price)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  )
}
