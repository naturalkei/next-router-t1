import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { JsonLd } from '@/src/components/json-ld'
import { SiteScripts } from '@/src/components/site-scripts'
import { buildItemListJsonLd } from '@/src/lib/json-ld'
import { listProducts } from '@/src/lib/products'

export const metadata: Metadata = {
  title: 'Welcome',
  description: 'Quiet goods for daily rituals — Next Router Lab storefront home.',
  openGraph: {
    title: 'Welcome',
    description: 'Quiet goods for daily rituals — Next Router Lab storefront home.',
    url: '/',
  },
}

export default function HomePage() {
  const products = listProducts()
  const featured = products.slice(0, 2)

  return (
    <>
      <SiteScripts />
      <JsonLd data={buildItemListJsonLd(products)} />
      <main className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-16">
        <section className="max-w-2xl space-y-4">
          <p className="text-sm uppercase tracking-[0.2em] text-accent">Welcome</p>
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            Quiet goods for daily rituals
          </h1>
          <p className="text-lg text-ink/75">
            A minimal dummy storefront for exploring Next.js App Router layouts,
            SEO metadata, and error boundaries.
          </p>
          <Link
            href="/products"
            className="inline-flex w-fit bg-accent px-5 py-3 text-sm font-medium text-paper transition hover:opacity-90"
          >
            Browse products
          </Link>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Featured</h2>
          <ul className="grid gap-6 sm:grid-cols-2">
            {featured.map((product) => (
              <li key={product.id}>
                <Link
                  href={`/products/${product.id}`}
                  className="block space-y-2 transition hover:opacity-90"
                >
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    width={800}
                    height={800}
                    className="aspect-square w-full object-cover"
                  />
                  <p className="font-medium">{product.name}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  )
}
