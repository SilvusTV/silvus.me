import { Link } from '@inertiajs/react'
import { ArrowLeft, Clock, ExternalLink } from 'lucide-react'
import { PageShell } from '../components/PageShell'
import { SeoHead } from '../components/SeoHead'
import { SITE_URL, breadcrumbJsonLd, personJsonLd, trimDescription } from '../lib/seo'
import { responsiveImageProps } from '../lib/responsive_images'

type Post = {
  id: number
  title: string
  slug: string
  excerpt: string
  content: string
  tags: string[]
  coverImageUrl: string | null
  publishedAt: string
  updatedAt: string
  behanceUrl: string | null
  readingMinutes: number
  contactCtaUrl: string
}

export default function BlogShow({ post }: { post: Post }) {
  const path = `/blog/${post.slug}`
  const description = trimDescription(post.excerpt)
  return (
    <PageShell>
      <SeoHead
        title={post.title}
        description={description}
        path={path}
        image={post.coverImageUrl}
        type="article"
        publishedAt={post.publishedAt}
        updatedAt={post.updatedAt}
        jsonLd={[
          personJsonLd,
          breadcrumbJsonLd([
            { name: 'Accueil', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: post.title, path },
          ]),
          {
            '@type': 'Article',
            '@id': `${SITE_URL}${path}#article`,
            headline: post.title,
            description,
            url: `${SITE_URL}${path}`,
            mainEntityOfPage: `${SITE_URL}${path}`,
            inLanguage: 'fr-FR',
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            author: { '@id': `${SITE_URL}/#hugo-combe` },
            publisher: { '@id': `${SITE_URL}/#hugo-combe` },
            ...(post.coverImageUrl ? { image: post.coverImageUrl } : {}),
            ...(post.tags.length ? { keywords: post.tags.join(', ') } : {}),
          },
        ]}
      />
      <article>
        <Link href="/blog" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950"><ArrowLeft className="h-4 w-4" /> Retour au blog</Link>

        <header className="mx-auto max-w-3xl text-center">
          <div className="flex flex-wrap justify-center gap-2">{post.tags.map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{tag}</span>)}</div>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">{post.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">{post.excerpt}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-sm text-slate-500"><time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time><span aria-hidden="true">•</span><span className="flex items-center gap-1"><Clock aria-hidden="true" className="h-4 w-4" /> {post.readingMinutes} min de lecture</span></div>
        </header>

        {post.coverImageUrl ? <figure className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"><img {...responsiveImageProps(post.coverImageUrl, '(max-width: 1024px) 100vw, 1024px')} alt={`Illustration de l’article ${post.title}`} fetchPriority="high" decoding="async" className="max-h-[620px] w-full object-cover" /></figure> : null}

        <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-slate-200 bg-white/90 px-4 py-7 shadow-sm sm:mt-12 sm:px-10 sm:py-12">
          <div className="blog-rich" dangerouslySetInnerHTML={{ __html: post.content }} />
        </div>

        {post.behanceUrl ? <aside className="mx-auto mt-8 max-w-3xl rounded-2xl border border-blue-200 bg-blue-50 p-5"><p className="text-sm font-semibold text-blue-950">Projet visuel associé</p><a href={post.behanceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-blue-800 underline underline-offset-4">Voir le projet sur Behance <ExternalLink className="h-4 w-4" /></a></aside> : null}

        <footer className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-8">
          <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600"><ArrowLeft className="h-4 w-4" /> Tous les articles</Link>
          <Link href={post.contactCtaUrl} className="dark-action rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white">Discuter de ce sujet</Link>
        </footer>
      </article>
    </PageShell>
  )
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }).format(new Date(value))
}
