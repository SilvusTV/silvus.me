import vine from '@vinejs/vine'

const blogFields = {
  title: vine.string().trim().minLength(3).maxLength(220),
  slug: vine.string().trim().minLength(3).maxLength(220),
  excerpt: vine.string().trim().minLength(10).maxLength(1000),
  content: vine.string().trim().minLength(20).maxLength(500000),
  tags: vine.array(vine.string().trim().maxLength(60)).maxLength(12),
  coverImageUrl: vine.string().trim().url().nullable().optional(),
  published: vine.boolean(),
  publishedAt: vine.string().optional(),
  behanceUrl: vine.string().trim().url().nullable().optional(),
}

export const createBlogPostValidator = vine.compile(vine.object(blogFields))

export const updateBlogPostValidator = vine.compile(
  vine.object({
    title: blogFields.title.optional(),
    slug: blogFields.slug.optional(),
    excerpt: blogFields.excerpt.optional(),
    content: blogFields.content.optional(),
    tags: blogFields.tags.optional(),
    coverImageUrl: blogFields.coverImageUrl,
    published: blogFields.published.optional(),
    publishedAt: blogFields.publishedAt,
    behanceUrl: blogFields.behanceUrl,
  })
)
