import { Link, usePage } from '@inertiajs/react'
import type { PropsWithChildren } from 'react'

const links = [
  { href: '/', label: 'Accueil' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/services', label: 'Services' },
  { href: '/parcours', label: 'Parcours' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' }
]

export function PageShell({ children }: PropsWithChildren) {
  const { url } = usePage()
  const path = url.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/'

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-4 sm:px-5 sm:pt-8">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:mb-3 focus:inline-flex focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Aller au contenu
      </a>
      <header className="mb-7 rounded-2xl border border-slate-200/80 bg-white/85 px-3 py-3 shadow-sm sm:mb-10 sm:px-5 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <Link href="/" aria-label="Accueil Silvus" className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-slate-600">
            silvus.me
          </Link>
          <nav aria-label="Navigation principale" className="grid w-full grid-cols-3 gap-1 text-center text-sm sm:flex sm:w-auto sm:flex-wrap">
            {links.map((item) => {
              const isPage = path === item.href
              const isSection = item.href !== '/' && path.startsWith(`${item.href}/`)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isPage ? 'page' : isSection ? 'location' : undefined}
                  className={`rounded-full px-2 py-2 transition sm:px-3 ${isPage || isSection
                    ? 'dark-action bg-slate-900 text-slate-50'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>{children}</main>
    </div>
  )
}
