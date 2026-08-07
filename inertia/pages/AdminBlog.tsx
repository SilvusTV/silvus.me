import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { ExternalLink, FileText, Plus, Search, Trash2 } from 'lucide-react'
import { AdminShell } from '../components/AdminShell'
import { RichTextEditor } from '../components/RichTextEditor'
import { ApiError, apiGet, apiSend, apiSendForm } from '../lib/api'

type BlogPost = {
  id: number
  title: string
  slug: string
  excerpt: string
  content: string
  tags: string[]
  coverImageUrl: string | null
  publishedAt: string | null
  createdAt: string
  updatedAt: string
  behanceUrl: string | null
  readingMinutes: number
}

type BlogForm = {
  title: string
  slug: string
  excerpt: string
  content: string
  tags: string
  coverImageUrl: string
  publishedAt: string
  behanceUrl: string
}

const emptyForm: BlogForm = {
  title: '', slug: '', excerpt: '', content: '<p></p>', tags: '', coverImageUrl: '', publishedAt: '', behanceUrl: '',
}

export default function AdminBlog() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [form, setForm] = useState<BlogForm>(emptyForm)
  const [dirty, setDirty] = useState(false)
  const [slugTouched, setSlugTouched] = useState(false)

  const selected = posts.find((post) => post.id === selectedId) || null
  const isEditing = Boolean(selected)
  const filteredPosts = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return needle ? posts.filter((post) => `${post.title} ${post.slug} ${post.tags.join(' ')}`.toLowerCase().includes(needle)) : posts
  }, [posts, query])

  useEffect(() => {
    let active = true
    apiGet<{ data: BlogPost[] }>('/api/admin/blog')
      .then((payload) => {
        if (!active) return
        setPosts(payload.data)
        const firstPost = payload.data[0] || null
        setSelectedId(firstPost?.id ?? null)
        if (firstPost) loadPostIntoForm(firstPost)
      })
      .catch((error) => active && setStatus(error instanceof ApiError ? error.message : 'Impossible de charger les articles.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  function loadPostIntoForm(post: BlogPost) {
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content || '<p></p>',
      tags: post.tags.join(', '),
      coverImageUrl: post.coverImageUrl || '',
      publishedAt: toDatetimeLocal(post.publishedAt),
      behanceUrl: post.behanceUrl || '',
    })
    setSlugTouched(true)
    setDirty(false)
    setStatus('')
  }

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (!dirty) return
      event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function change<K extends keyof BlogForm>(key: K, value: BlogForm[K]) {
    setForm((current) => ({ ...current, [key]: value }))
    setDirty(true)
  }

  function changeTitle(value: string) {
    setForm((current) => ({ ...current, title: value, ...(!isEditing && !slugTouched ? { slug: slugify(value) } : {}) }))
    setDirty(true)
  }

  function selectPost(id: number) {
    if (dirty && !window.confirm('Abandonner les modifications non enregistrées ?')) return
    const post = posts.find((item) => item.id === id)
    if (!post) return
    loadPostIntoForm(post)
    setSelectedId(id)
  }

  function createArticle() {
    if (dirty && !window.confirm('Abandonner les modifications non enregistrées ?')) return
    setSelectedId(null)
    setForm(emptyForm)
    setSlugTouched(false)
    setDirty(false)
    setStatus('')
  }

  async function save(publish: boolean) {
    if (form.title.trim().length < 3 || form.slug.trim().length < 3 || form.excerpt.trim().length < 10) {
      setStatus('Titre, slug et résumé sont incomplets.')
      return
    }
    if (stripHtml(form.content).length < 10) {
      setStatus('Ajoute un peu de contenu avant d’enregistrer.')
      return
    }

    setSubmitting(true)
    setStatus('')
    const payload = {
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt,
      content: form.content,
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      coverImageUrl: form.coverImageUrl.trim() || null,
      behanceUrl: form.behanceUrl.trim() || null,
      published: publish,
      publishedAt: publish ? normalizeDatetime(form.publishedAt) || undefined : undefined,
    }

    try {
      const response = selected
        ? await apiSend<{ data: BlogPost }>(`/api/admin/blog/${selected.id}`, 'PATCH', payload)
        : await apiSend<{ data: BlogPost }>('/api/admin/blog', 'POST', payload)
      setPosts((current) => selected ? current.map((post) => post.id === response.data.id ? response.data : post) : [response.data, ...current])
      setSelectedId(response.data.id)
      loadPostIntoForm(response.data)
      setDirty(false)
      setStatus(publish ? 'Article publié.' : 'Brouillon enregistré.')
    } catch (error) {
      setStatus(error instanceof ApiError ? error.message : 'Enregistrement impossible.')
    } finally {
      setSubmitting(false)
    }
  }

  async function uploadImage(file: File): Promise<string> {
    const body = new FormData()
    body.set('file', file)
    body.set('prefix', `blog/${form.slug || 'nouvel-article'}`)
    const response = await apiSendForm<{ data: { url: string } }>('/api/admin/s3/upload', 'POST', body)
    setStatus('Image importée et insérée.')
    return response.data.url
  }

  async function removeSelected() {
    if (!selected || !window.confirm(`Supprimer définitivement « ${selected.title} » ?`)) return
    setSubmitting(true)
    try {
      await apiSend(`/api/admin/blog/${selected.id}`, 'DELETE', {})
      setPosts((current) => current.filter((post) => post.id !== selected.id))
      setSelectedId(null)
      setForm(emptyForm)
      setDirty(false)
      setStatus('Article supprimé.')
    } catch (error) {
      setStatus(error instanceof ApiError ? error.message : 'Suppression impossible.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <AdminShell>Chargement du blog…</AdminShell>

  return (
    <AdminShell>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">Administration</p>
          <h1 className="text-3xl font-semibold text-slate-950">Blog</h1>
          <p className="mt-1 text-sm text-slate-600">Écris librement, prévisualise et publie quand tu es prêt.</p>
        </div>
        <button type="button" onClick={createArticle} className="dark-action flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white">
          <Plus className="h-4 w-4" /> Nouvel article
        </button>
      </header>

      <div className="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)_260px]">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm xl:sticky xl:top-4">
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher…" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </label>
          <div className="mt-3 grid max-h-[65vh] gap-1.5 overflow-y-auto">
            {filteredPosts.map((post) => (
              <button key={post.id} type="button" onClick={() => selectPost(post.id)} className={`rounded-xl border p-3 text-left transition ${selectedId === post.id ? 'border-slate-900 bg-slate-900 text-white' : 'border-transparent hover:border-slate-200 hover:bg-slate-50'}`}>
                <p className="line-clamp-2 text-sm font-medium">{post.title}</p>
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] opacity-70">
                  <span>{formatShortDate(post.updatedAt)}</span>
                  <span className={`rounded-full px-2 py-0.5 ${post.publishedAt ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{post.publishedAt ? 'Publié' : 'Brouillon'}</span>
                </div>
              </button>
            ))}
            {filteredPosts.length === 0 ? <p className="p-3 text-sm text-slate-500">Aucun article.</p> : null}
          </div>
        </aside>

        <main className="min-w-0 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm sm:p-6">
          <form onSubmit={(event: FormEvent) => { event.preventDefault(); void save(Boolean(selected?.publishedAt)) }} className="grid gap-5">
            <div>
              <input value={form.title} onChange={(event) => changeTitle(event.target.value)} placeholder="Titre de l’article" className="w-full border-0 bg-transparent text-3xl font-semibold tracking-tight text-slate-950 outline-none placeholder:text-slate-300" />
              <textarea value={form.excerpt} onChange={(event) => change('excerpt', event.target.value)} rows={2} placeholder="Un résumé accrocheur visible dans la liste des articles…" className="mt-2 w-full resize-none border-0 bg-transparent text-base text-slate-600 outline-none placeholder:text-slate-300" />
            </div>
            <RichTextEditor key={selectedId ?? 'new'} value={form.content} onChange={(value) => change('content', value)} onUploadImage={uploadImage} disabled={submitting} />
          </form>
          {status ? <p role="status" className={`mt-4 rounded-xl px-4 py-3 text-sm ${/impossible|incomplet|ajoute/i.test(status) ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-700'}`}>{status}</p> : null}
        </main>

        <aside className="grid h-fit gap-4 xl:sticky xl:top-4">
          <section className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Publication</h2>
            <p className="mt-1 text-xs text-slate-500">{dirty ? 'Modifications non enregistrées' : 'Toutes les modifications sont enregistrées'}</p>
            <div className="mt-4 grid gap-2">
              <button type="button" disabled={submitting} onClick={() => void save(false)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">{selected?.publishedAt ? 'Dépublier et enregistrer' : 'Enregistrer en brouillon'}</button>
              <button type="button" disabled={submitting} onClick={() => void save(true)} className="dark-action rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50">{submitting ? 'Enregistrement…' : selected?.publishedAt ? 'Mettre à jour' : 'Publier'}</button>
              {selected?.publishedAt ? <a href={`/blog/${selected.slug}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"><ExternalLink className="h-4 w-4" /> Voir l’article</a> : null}
            </div>
          </section>

          <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Réglages</h2>
            <Field label="Slug"><input value={form.slug} onChange={(event) => { change('slug', event.target.value); setSlugTouched(true) }} className="admin-field" placeholder="mon-article" /></Field>
            <Field label="Tags"><input value={form.tags} onChange={(event) => change('tags', event.target.value)} className="admin-field" placeholder="dev, broadcast" /></Field>
            <Field label="Date de publication"><input type="datetime-local" value={form.publishedAt} onChange={(event) => change('publishedAt', event.target.value)} className="admin-field" /></Field>
            <Field label="Image de couverture"><input type="url" value={form.coverImageUrl} onChange={(event) => change('coverImageUrl', event.target.value)} className="admin-field" placeholder="https://…" /></Field>
            {form.coverImageUrl ? <img src={form.coverImageUrl} alt="Aperçu de la couverture" className="aspect-video w-full rounded-xl object-cover" /> : null}
            <details className="rounded-xl border border-slate-200 p-3">
              <summary className="cursor-pointer text-sm font-medium text-slate-700">Intégrations</summary>
              <Field label="Projet Behance"><input type="url" value={form.behanceUrl} onChange={(event) => change('behanceUrl', event.target.value)} className="admin-field mt-1" placeholder="https://behance.net/gallery/…" /></Field>
            </details>
          </section>

          {selected ? <button type="button" disabled={submitting} onClick={() => void removeSelected()} className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"><Trash2 className="h-4 w-4" /> Supprimer l’article</button> : (
            <div className="flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-xs text-blue-800"><FileText className="mt-0.5 h-4 w-4 shrink-0" /> Le nouvel article sera privé tant que tu l’enregistres en brouillon.</div>
          )}
        </aside>
      </div>
    </AdminShell>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-1"><span className="text-xs font-medium text-slate-600">{label}</span>{children}</label>
}

function slugify(value: string): string {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
}

function toDatetimeLocal(value: string | null): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function normalizeDatetime(value: string): string | null {
  if (!value.trim()) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function formatShortDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(date)
}
