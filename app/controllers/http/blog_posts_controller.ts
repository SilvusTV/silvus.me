import type { HttpContext } from '@adonisjs/core/http'
import { normalizeBlogContent, plainTextFromBlogContent } from '#services/blog_content_service'
import { sql } from '#services/db_service'
import { createBlogPostValidator, updateBlogPostValidator } from '#validators/blog_post_validator'

type BlogRow = {
  id: number
  title: string
  slug: string
  excerpt: string
  content: string
  tags: string[] | null
  cover_image_url: string | null
  published_at: string | null
  behance_url: string | null
  created_at: string
  updated_at: string
}

const blogColumns = `
  id, title, slug, excerpt, content, tags, cover_image_url,
  published_at::text, behance_url, created_at::text, updated_at::text
`

export default class BlogPostsController {
  async index({ response }: HttpContext) {
    try {
      return response.ok({ data: await getPublishedPosts() })
    } catch {
      return response.internalServerError({ message: 'Impossible de charger les articles pour le moment.' })
    }
  }

  async show({ response, params }: HttpContext) {
    try {
      const post = await getPublishedPost(params.slug)
      if (!post) return response.notFound({ message: 'Article introuvable' })
      return response.ok(post)
    } catch {
      return response.internalServerError({ message: 'Impossible de charger cet article pour le moment.' })
    }
  }

  async adminIndex({ response }: HttpContext) {
    try {
      const posts = await sql<BlogRow>(`
        select ${blogColumns}
        from blog_posts
        order by updated_at desc, created_at desc
      `)
      return response.ok({ data: posts.rows.map((row) => mapBlogRow(row, true)) })
    } catch {
      return response.internalServerError({ message: 'Impossible de charger les articles admin.' })
    }
  }

  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(createBlogPostValidator)
    const slug = slugify(payload.slug)
    if (slug.length < 3) return response.badRequest({ message: 'Le slug est invalide.' })

    try {
      const result = await sql<BlogRow>(`
        insert into blog_posts (
          title, slug, excerpt, content, tags, cover_image_url, published_at, behance_url
        ) values ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)
        returning ${blogColumns}
      `, [
        payload.title,
        slug,
        payload.excerpt,
        normalizeBlogContent(payload.content),
        JSON.stringify(normalizeTags(payload.tags)),
        payload.coverImageUrl || null,
        payload.published ? payload.publishedAt || new Date().toISOString() : null,
        payload.behanceUrl || null,
      ])
      return response.created({ data: mapBlogRow(result.rows[0], true) })
    } catch (error: any) {
      if (error?.code === '23505') {
        return response.conflict({ message: 'Un article existe deja avec ce slug.' })
      }
      return response.internalServerError({ message: 'Creation de l article impossible.' })
    }
  }

  async update({ request, response, params }: HttpContext) {
    const payload = await request.validateUsing(updateBlogPostValidator)
    const updates: string[] = []
    const values: unknown[] = []
    let index = 1

    const add = (column: string, value: unknown, cast = '') => {
      updates.push(`${column} = $${index++}${cast}`)
      values.push(value)
    }

    if (payload.title !== undefined) add('title', payload.title)
    if (payload.slug !== undefined) {
      const slug = slugify(payload.slug)
      if (slug.length < 3) return response.badRequest({ message: 'Le slug est invalide.' })
      add('slug', slug)
    }
    if (payload.excerpt !== undefined) add('excerpt', payload.excerpt)
    if (payload.content !== undefined) add('content', normalizeBlogContent(payload.content))
    if (payload.tags !== undefined) add('tags', JSON.stringify(normalizeTags(payload.tags)), '::jsonb')
    if (payload.coverImageUrl !== undefined) add('cover_image_url', payload.coverImageUrl || null)
    if (payload.behanceUrl !== undefined) add('behance_url', payload.behanceUrl || null)
    if (payload.published !== undefined) {
      add('published_at', payload.published ? payload.publishedAt || new Date().toISOString() : null)
    } else if (payload.publishedAt !== undefined) {
      add('published_at', payload.publishedAt)
    }

    if (updates.length === 0) return response.badRequest({ message: 'Aucune modification a appliquer.' })
    values.push(Number(params.id))

    try {
      const result = await sql<BlogRow>(`
        update blog_posts
        set ${updates.join(', ')}, updated_at = now()
        where id = $${index}
        returning ${blogColumns}
      `, values)
      const row = result.rows[0]
      if (!row) return response.notFound({ message: 'Article introuvable' })
      return response.ok({ data: mapBlogRow(row, true) })
    } catch (error: any) {
      if (error?.code === '23505') {
        return response.conflict({ message: 'Un article existe deja avec ce slug.' })
      }
      return response.internalServerError({ message: 'Mise a jour impossible.' })
    }
  }

  async destroy({ response, params }: HttpContext) {
    try {
      const result = await sql<{ id: number }>(
        'delete from blog_posts where id = $1 returning id',
        [Number(params.id)]
      )
      if (!result.rows[0]) return response.notFound({ message: 'Article introuvable' })
      return response.ok({ deleted: true })
    } catch {
      return response.internalServerError({ message: 'Suppression impossible.' })
    }
  }
}

export function mapBlogRow(row: BlogRow, includeContent: boolean) {
  const normalizedContent = normalizeBlogContent(row.content)
  const words = plainTextFromBlogContent(normalizedContent).split(/\s+/).filter(Boolean).length
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    ...(includeContent ? { content: normalizedContent } : {}),
    tags: row.tags || [],
    coverImageUrl: row.cover_image_url,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    behanceUrl: row.behance_url,
    readingMinutes: Math.max(1, Math.ceil(words / 220)),
  }
}

export async function getPublishedPosts() {
  const posts = await sql<BlogRow>(`
    select ${blogColumns}
    from blog_posts
    where published_at is not null and published_at <= now()
    order by published_at desc, created_at desc
  `)
  return posts.rows.map((row) => mapBlogRow(row, false))
}

export async function getPublishedPost(slug: string) {
  const result = await sql<BlogRow>(`
    select ${blogColumns}
    from blog_posts
    where slug = $1 and published_at is not null and published_at <= now()
    limit 1
  `, [slug])
  const row = result.rows[0]
  if (!row) return null
  return {
    ...mapBlogRow(row, true),
    contactCtaUrl: `/contact?source=blog&post=${row.slug}&subject=${encodeURIComponent(`À propos : ${row.title}`)}`,
  }
}

function normalizeTags(tags: string[]): string[] {
  return [...new Set(tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean))].slice(0, 12)
}

function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
