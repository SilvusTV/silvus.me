import { Link } from '@inertiajs/react'
import { ArrowRight, Clock, Search } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { PageShell } from '../components/PageShell'
import { SeoHead } from '../components/SeoHead'
import { SITE_URL, breadcrumbJsonLd, personJsonLd } from '../lib/seo'
import { responsiveImageProps } from '../lib/responsive_images'

type Post = {
  id: number
  title: string
  slug: string
  excerpt: string
  tags: string[]
  coverImageUrl: string | null
  publishedAt: string
  readingMinutes: number
}

export default function BlogIndex({ posts, loadError = '' }: { posts: Post[]; loadError?: string }) {
  const [query, setQuery] = useState('')
  const [activeTag, setActiveTag] = useState('')

  const tags = useMemo(() => [...new Set(posts.flatMap((post) => post.tags))].sort(), [posts])
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return posts.filter((post) => {
      if (activeTag && !post.tags.includes(activeTag)) return false
      return !needle || `${post.title} ${post.excerpt} ${post.tags.join(' ')}`.toLowerCase().includes(needle)
    })
  }, [activeTag, posts, query])

  return (
    <PageShell>
      <SeoHead
        title="Blog production live, régie & développement broadcast"
        description="Retours d’expérience sur OBS, régie, production live, outils temps réel, streaming et architecture logicielle."
        path="/blog"
        jsonLd={[
          personJsonLd,
          breadcrumbJsonLd([{ name: 'Accueil', path: '/' }, { name: 'Blog', path: '/blog' }]),
          {
            '@type': 'Blog',
            '@id': `${SITE_URL}/blog#blog`,
            name: 'Blog production live, régie et développement broadcast',
            url: `${SITE_URL}/blog`,
            inLanguage: 'fr-FR',
            author: { '@id': `${SITE_URL}/#hugo-combe` },
          },
        ]}
      />
      <header className="mb-8 border-b border-slate-200 pb-8">
        <p className="mb-2 text-sm font-medium uppercase tracking-[0.18em] text-slate-500">Notes & retours d’expérience</p>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">Ce que j’apprends en construisant.</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">Développement, architecture, produit et production broadcast — avec les décisions, les erreurs et les résultats.</p>
      </header>

      {!loadError && posts.length > 0 && <section className="mb-8 grid gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm">
        <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-slate-400" />
          <span className="sr-only">Rechercher un article</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un article…" className="min-w-0 flex-1 bg-transparent" />
        </label>
        {tags.length ? <div className="flex flex-wrap gap-2">
          <TagButton active={!activeTag} onClick={() => setActiveTag('')}>Tous</TagButton>
          {tags.map((tag) => <TagButton key={tag} active={activeTag === tag} onClick={() => setActiveTag(tag)}>{tag}</TagButton>)}
        </div> : null}
      </section>}

      {loadError ? <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">{loadError}</p> : null}

      {!loadError ? <div className="grid gap-6 md:grid-cols-2">
        {filtered.map((post, index) => (
          <article key={post.id} className={`group min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-sm ${index === 0 && !query.trim() && !activeTag ? 'md:col-span-2' : ''} ${post.coverImageUrl && index === 0 && !query.trim() && !activeTag ? 'md:grid md:grid-cols-2' : ''}`}>
            {post.coverImageUrl && (
              <img
                {...responsiveImageProps(post.coverImageUrl, '(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 50vw, 484px')}
                alt=""
                loading="lazy"
                decoding="async"
                className="aspect-video h-full w-full bg-slate-100 object-cover"
              />
            )}
            <div className="flex flex-col p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time><span>•</span><span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {post.readingMinutes} min</span>
              </div>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950"><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
              <p className="mt-3 line-clamp-3 leading-7 text-slate-600">{post.excerpt}</p>
              <div className="mt-4 flex flex-wrap gap-2">{post.tags.map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{tag}</span>)}</div>
              <Link href={`/blog/${post.slug}`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-900">Lire l’article <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></Link>
            </div>
          </article>
        ))}
      </div> : null}

      {!loadError && filtered.length === 0 ? <p role="status" className="rounded-2xl border border-slate-200 bg-white/80 p-6 text-slate-600">{posts.length ? 'Aucun article ne correspond à cette recherche.' : 'Aucun article publié pour le moment.'}</p> : null}
    </PageShell>
  )
}

function TagButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-pressed={active} onClick={onClick} className={`rounded-full border px-3 py-1.5 text-sm transition ${active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'}`}>{children}</button>
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }).format(new Date(value))
}
