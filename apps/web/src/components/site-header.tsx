import Link from 'next/link'

const NavItems = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Products' },
] as const

export function SiteHeader() {
  return (
    <header
      data-testid="site-header"
      className="border-b border-ink/10 bg-paper/90 backdrop-blur"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight text-accent">
          Next Router Lab
        </Link>
        <nav aria-label="Primary" className="flex gap-4 text-sm">
          {NavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-ink/70 transition hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
