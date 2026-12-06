import { Link } from '@inertiajs/react'
import { PageShell } from '../components/PageShell'
import { PortfolioCover } from '../components/PortfolioCover'
import { SeoHead } from '../components/SeoHead'
import { SITE_URL, breadcrumbJsonLd, personJsonLd, trimDescription } from '../lib/seo'
import { formatPortfolioPeriod } from '../lib/portfolio_dates'

type LinkItem = { label: string; url: string }

type Entry = {
  id: number
  type: 'project' | 'event' | 'experience' | 'skill'
  slug: string
  title: string
  summary: string
  context: string | null
  stack: string[]
  impactMetrics: Record<string, string>
  coverImageUrl: string | null
  detailsHtml: string
  externalLinks: LinkItem[]
  startDate?: string | null
  endDate?: string | null
  highlighted: boolean
}

export default function PortfolioDetail({ entry }: { entry: Entry }) {
  const path = `/portfolio/${entry.slug}`
  const description = trimDescription(entry.summary)
  const period = formatPortfolioPeriod(entry.startDate, entry.endDate)
  const schemaType = ['streamremote', 'streamwidget'].includes(entry.slug) ? 'SoftwareApplication' : 'CreativeWork'

  return (
    <PageShell>
      <SeoHead
        title={`${entry.title} - Étude de cas broadcast`}
        description={description}
        path={path}
        image={entry.coverImageUrl}
        jsonLd={[
          personJsonLd,
          breadcrumbJsonLd([
            { name: 'Accueil', path: '/' },
            { name: 'Portfolio', path: '/portfolio' },
            { name: entry.title, path },
          ]),
          {
            '@type': schemaType,
            '@id': `${SITE_URL}${path}#project`,
            name: entry.title,
            description,
            url: `${SITE_URL}${path}`,
            inLanguage: 'fr-FR',
            creator: { '@id': `${SITE_URL}/#hugo-combe` },
            ...(entry.coverImageUrl ? { image: entry.coverImageUrl } : {}),
            ...(entry.stack.length ? { keywords: entry.stack.join(', ') } : {}),
          },
        ]}
      />
      <Link
        href="/portfolio"
        className="mb-4 inline-flex rounded-full border border-slate-300 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100"
      >
        Retour au portfolio
      </Link>

      <article className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm">
        <header>
          {entry.coverImageUrl ? (
            <PortfolioCover
              src={entry.coverImageUrl}
              sizes="(max-width: 1024px) 100vw, 984px"
              alt={`Illustration de l’étude de cas ${entry.title}`}
              priority
              className="aspect-video max-h-80 w-full bg-slate-100 object-cover"
            />
          ) : null}
          <div className="border-b border-slate-200 px-5 py-6 sm:px-8">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
              <span className="rounded-full bg-slate-100 px-2.5 py-1">{typeLabel(entry.type)}</span>
              {period && <span>{period}</span>}
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{entry.title}</h1>
            <p className="mt-2 max-w-3xl leading-7 text-slate-600">{entry.summary}</p>
          </div>
        </header>

        <div className="grid items-start gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <section className="portfolio-rich min-w-0">
            <div dangerouslySetInnerHTML={{ __html: entry.detailsHtml }} />
          </section>

          <aside className="grid gap-5">
            {entry.externalLinks.length > 0 ? (
              <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-700">Liens projet</h2>
                <div className="flex flex-wrap gap-2">
                  {entry.externalLinks.map((item) => (
                    <a
                      key={`${item.label}-${item.url}`}
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </section>
            ) : null}

            {entry.stack.length > 0 ? (
              <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-700">Stack</h2>
                <p className="font-mono text-xs uppercase tracking-wide text-slate-600">{entry.stack.join(' · ')}</p>
              </section>
            ) : null}

            {Object.keys(entry.impactMetrics).length > 0 ? (
              <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-700">Impact</h2>
                <p className="text-sm text-slate-600">
                  {Object.entries(entry.impactMetrics)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(' · ')}
                </p>
              </section>
            ) : null}
          </aside>
        </div>
      </article>
      <nav aria-label="Poursuivre la navigation" className="mt-8 grid gap-3 sm:grid-cols-3">
        <Link href="/portfolio" className="rounded-2xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-800">Découvrir les autres études de cas</Link>
        <Link href="/blog" className="rounded-2xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-800">Lire les retours d’expérience</Link>
        <Link href={`/contact?source=portfolio&subject=${encodeURIComponent(entry.title)}`} className="dark-action rounded-2xl bg-slate-900 p-4 text-sm font-medium text-white">Échanger sur un besoin similaire</Link>
      </nav>
    </PageShell>
  )
}

function typeLabel(type: Entry['type']): string {
  return ({ project: 'Projet', event: 'Événement', experience: 'Expérience', skill: 'Compétence' })[type]
}
