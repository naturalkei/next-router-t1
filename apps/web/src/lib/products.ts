export type Product = {
  id: string
  name: string
  description: string
  price: number
  imageUrl: string
}

export const Products: Product[] = [
  {
    id: '1',
    name: 'Cedar Desk Lamp',
    description: 'Warm ceramic base with an adjustable brass arm for focused evening work.',
    price: 89_000,
    imageUrl: 'https://picsum.photos/seed/cedar-lamp/800/800',
  },
  {
    id: '2',
    name: 'Linen Throw',
    description: 'Stone-washed linen throw for soft layering on sofas and reading chairs.',
    price: 64_000,
    imageUrl: 'https://picsum.photos/seed/linen-throw/800/800',
  },
  {
    id: '3',
    name: 'Stoneware Mug',
    description: 'Speckled stoneware mug with a wide handle and matte glaze.',
    price: 28_000,
    imageUrl: 'https://picsum.photos/seed/stone-mug/800/800',
  },
]

export function listProducts(): Product[] {
  return Products
}

export function getProduct(id: string): Product | undefined {
  return Products.find((product) => product.id === id)
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
    maximumFractionDigits: 0,
  }).format(price)
}
