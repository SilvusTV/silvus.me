import { Link } from '@inertiajs/react'
import { useState } from 'react'
import { PageShell } from '../components/PageShell'
import { PortfolioCover } from '../components/PortfolioCover'
import { SeoHead } from '../components/SeoHead'
import { SITE_URL, breadcrumbJsonLd, personJsonLd } from '../lib/seo'
import { formatPortfolioPeriod } from '../lib/portfolio_dates'

type Entry = {
  id: number
  type: 'project' | 'event' | 'experience' | 'skill'
  slug: string
  title: string
  summary: string
  context: string | null
  stack: string[]
  coverImageUrl: string | null
  startDate?: string | null
  endDate?: string | null
  highlighted: boolean
}

const typeLabels: Record<Entry['type'], string> = {
  project: 'Projet',
  event: 'Événement',
  experience: 'Expérience',
  skill: 'Compétence',
}

function excerpt(value: string): string {
  return value.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1').replace(/\s+/g, ' ').trim()
}

export default function Portfolio({ entries, loadError = '' }: { entries: Entry[]; loadError?: string }) {
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<'all' | Entry['type']>('all')

  const normalizedQuery = query.trim().toLowerCase()

  const filteredEntries = entries.filter((entry) => {
    if (kind !== 'all' && entry.type !== kind) {
      return false
    }

    if (!normalizedQuery) {
      return true
    }

    const searchable = [entry.title, entry.summary, entry.context || '', ...entry.stack].join(' ').toLowerCase()
    return searchable.includes(normalizedQuery)
  })

  return (
    <PageShell>
      <SeoHead
        title="Portfolio broadcast, streaming & outils live"
        description="Études de cas en direction technique, régie live, OBS, streaming esport et développement d’outils de production."
        path="/portfolio"
        jsonLd={[
          personJsonLd,
          breadcrumbJsonLd([{ name: 'Accueil', path: '/' }, { name: 'Portfolio', path: '/portfolio' }]),
          {
            '@type': 'CollectionPage',
            '@id': `${SITE_URL}/portfolio#collection`,
            name: 'Portfolio broadcast, streaming et outils live',
            url: `${SITE_URL}/portfolio`,
            inLanguage: 'fr-FR',
            author: { '@id': `${SITE_URL}/#hugo-combe` },
          },
        ]}
      />
      <section className="mb-6 grid gap-3">
        <h1 className="text-3xl font-semibold text-slate-900">Portfolio</h1>
        <p className="max-w-2xl text-slate-600">
          Projets de régie, événements en direct et outils développés pour les équipes de production.
        </p>
      </section>

      <section className="mb-6 grid gap-3 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm">
        <input
          type="search"
          aria-label="Rechercher dans le portfolio"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rechercher un projet…"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap gap-2 text-sm" role="group" aria-label="Filtrer le portfolio">
          {(['all', 'project', 'event', 'experience', 'skill'] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setKind(filter)}
              aria-pressed={kind === filter}
              className={[
                'rounded-full border px-3 py-1.5 transition',
                kind === filter
                  ? 'dark-action border-slate-900 bg-slate-900 text-slate-50'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-100'
              ].join(' ')}
            >
              {filter === 'all' ? 'Tout' : typeLabels[filter]}
            </button>
          ))}
        </div>
      </section>

      {loadError ? <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">{loadError}</p> : null}

      {!loadError && (
        <ul className="grid gap-4 md:grid-cols-2">
          {filteredEntries.map((entry) => {
            const period = formatPortfolioPeriod(entry.startDate, entry.endDate)
            return (
              <li key={entry.id} className="h-full min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-sm">
                <article className="flex h-full flex-col">
                  {entry.coverImageUrl && (
                    <PortfolioCover
                      src={entry.coverImageUrl}
                      sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 50vw, 484px"
                      alt=""
                      className="aspect-video w-full bg-slate-100 object-cover"
                    />
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-xs uppercase tracking-wide text-slate-500">
                      <span>{typeLabels[entry.type]}</span>
                      {entry.highlighted && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">À la une</span>}
                    </div>
                    <h2 className="text-xl font-semibold text-slate-900">{entry.title}</h2>
                    {period && <p className="mt-1 text-xs text-slate-500">{period}</p>}
                    <p className="mt-3 text-sm leading-6 text-slate-600">{excerpt(entry.summary)}</p>
                    <div className="mt-auto grid justify-items-start gap-4 pt-4">
                      {entry.stack.length > 0 && (
                        <p className="font-mono text-xs uppercase tracking-wide text-slate-500">{entry.stack.join(' · ')}</p>
                      )}
                      <Link
                        href={`/portfolio/${entry.slug}`}
                        aria-label={`Voir le détail de ${entry.title}`}
                        className="inline-flex rounded-full border border-slate-300 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100"
                      >
                        Voir le détail
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      )}
      {!loadError && filteredEntries.length === 0 ? (
        <p role="status" className="mt-4 rounded-xl border border-slate-200 bg-white/80 p-4 text-sm text-slate-600">
          {entries.length ? 'Aucun résultat pour cette recherche.' : 'Aucun projet publié pour le moment.'}
        </p>
      ) : null}
      <aside className="mt-8 rounded-2xl border border-slate-200 bg-white/80 p-5 text-sm text-slate-600">
        Un projet similaire ? <Link href="/contact?source=portfolio" className="font-semibold text-slate-900 underline">Présentez-moi votre contexte de production</Link>.
      </aside>
    </PageShell>
  )
}
