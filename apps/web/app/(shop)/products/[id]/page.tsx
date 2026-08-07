import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatPrice, getProduct } from '@/src/lib/products'

type ProductPageProps = {
  params: Promise<{
    id: string
  }>
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params
  const product = getProduct(id)

  if (!product) {
    notFound()
  }

  return (
    <main className="mx-auto grid max-w-5xl gap-10 px-6 py-16 md:grid-cols-2">
      <Image
        src={product.imageUrl}
        alt={product.name}
        width={800}
        height={800}
        className="aspect-square w-full object-cover"
        priority
      />
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-sm uppercase tracking-[0.2em] text-accent">Product</p>
          <h1 className="text-3xl font-semibold tracking-tight">{product.name}</h1>
          <p className="text-xl">{formatPrice(product.price)}</p>
          <p className="text-ink/75">{product.description}</p>
        </div>
        <Link href="/products" className="inline-flex text-sm text-accent underline-offset-4 hover:underline">
          Back to products
        </Link>
      </div>
    </main>
  )
}
