import { Head, Link } from '@inertiajs/react'
import { ArrowLeft, Clock, ExternalLink } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PageShell } from '../components/PageShell'
import { apiGet } from '../lib/api'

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

export default function BlogShow({ slug }: { slug: string }) {
  const [post, setPost] = useState<Post | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiGet<Post>(`/api/blog/${slug}`).then((payload) => active && setPost(payload)).catch(() => active && setError('Article introuvable ou indisponible.'))
    return () => { active = false }
  }, [slug])

  if (!post && !error) return <PageShell><div className="mx-auto h-96 max-w-3xl animate-pulse rounded-2xl bg-slate-200/70" /></PageShell>

  return (
    <PageShell>
      {post ? <Head title={post.title}><meta name="description" content={post.excerpt} /></Head> : null}
      {error ? <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">{error}</p> : null}
      {post ? <article>
        <Link href="/blog" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950"><ArrowLeft className="h-4 w-4" /> Retour au blog</Link>

        <header className="mx-auto max-w-3xl text-center">
          <div className="flex flex-wrap justify-center gap-2">{post.tags.map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{tag}</span>)}</div>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">{post.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">{post.excerpt}</p>
          <div className="mt-5 flex items-center justify-center gap-3 text-sm text-slate-500"><time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time><span>•</span><span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {post.readingMinutes} min de lecture</span></div>
        </header>

        {post.coverImageUrl ? <figure className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"><img src={post.coverImageUrl} alt="" className="max-h-[620px] w-full object-cover" /></figure> : null}

        <div className="mx-auto mt-12 max-w-3xl rounded-3xl border border-slate-200 bg-white/90 px-6 py-8 shadow-sm sm:px-10 sm:py-12">
          <div className="blog-rich" dangerouslySetInnerHTML={{ __html: post.content }} />
        </div>

        {post.behanceUrl ? <aside className="mx-auto mt-8 max-w-3xl rounded-2xl border border-blue-200 bg-blue-50 p-5"><p className="text-sm font-semibold text-blue-950">Projet visuel associé</p><a href={post.behanceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-blue-800 underline underline-offset-4">Voir le projet sur Behance <ExternalLink className="h-4 w-4" /></a></aside> : null}

        <footer className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-8">
          <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600"><ArrowLeft className="h-4 w-4" /> Tous les articles</Link>
          <Link href={post.contactCtaUrl} className="dark-action rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white">Discuter de ce sujet</Link>
        </footer>
      </article> : null}
    </PageShell>
  )
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value))
}
