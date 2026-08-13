import { Head } from '@inertiajs/react'
import { AUTHOR_NAME, DEFAULT_SOCIAL_IMAGE, SITE_NAME, absoluteUrl } from '../lib/seo'

type JsonLdNode = Record<string, unknown>

type SeoHeadProps = {
  title: string
  description: string
  path: string
  image?: string | null
  type?: 'website' | 'article' | 'profile'
  noIndex?: boolean
  publishedAt?: string | null
  updatedAt?: string | null
  jsonLd?: JsonLdNode | JsonLdNode[]
}

export function SeoHead({
  title,
  description,
  path,
  image,
  type = 'website',
  noIndex = false,
  publishedAt,
  updatedAt,
  jsonLd,
}: SeoHeadProps) {
  const canonical = absoluteUrl(path)
  const socialImage = image ? absoluteUrl(image) : DEFAULT_SOCIAL_IMAGE
  const graph = jsonLd
    ? {
        '@context': 'https://schema.org',
        '@graph': Array.isArray(jsonLd) ? jsonLd : [jsonLd],
      }
    : null

  return (
    <Head title={title}>
      <meta name="description" content={description} />
      <meta name="author" content={AUTHOR_NAME} />
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'} />
      <link rel="canonical" href={canonical} />

      <meta property="og:locale" content="fr_FR" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={socialImage} />
      <meta property="og:image:alt" content={`${title} - ${SITE_NAME}`} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={socialImage} />
      {publishedAt ? <meta property="article:published_time" content={publishedAt} /> : null}
      {updatedAt ? <meta property="article:modified_time" content={updatedAt} /> : null}
      {graph ? <script type="application/ld+json">{JSON.stringify(graph)}</script> : null}
    </Head>
  )
}
