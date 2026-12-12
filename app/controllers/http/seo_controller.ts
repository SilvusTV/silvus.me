import type { HttpContext } from '@adonisjs/core/http'
import { getPublishedPosts } from '#controllers/http/blog_posts_controller'
import { getPublicPortfolioEntries } from '#controllers/http/portfolio_controller'

const SITE_URL = 'https://silvus.me'

export default class SeoController {
  robots({ response }: HttpContext) {
    response.header('Content-Type', 'text/plain; charset=utf-8')
    response.header('Cache-Control', 'public, max-age=3600')
    return response.send([
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/',
      `Sitemap: ${SITE_URL}/sitemap.xml`,
      '',
    ].join('\n'))
  }

  async sitemap({ response }: HttpContext) {
    const staticPaths = [
      '/',
      '/portfolio',
      '/parcours',
      '/blog',
      '/contact',
      '/services',
      '/services/developpement-web-freelance',
      '/services/direction-technique-production-live',
      '/services/regie-obs-vmix-freelance',
      '/services/developpement-outils-broadcast',
      '/services/production-streaming-esport',
    ]
    let portfolioPaths: string[] = []
    let blogPaths: string[] = []

    try {
      portfolioPaths = (await getPublicPortfolioEntries()).map((entry) => `/portfolio/${entry.slug}`)
    } catch {
      // Le sitemap statique reste disponible pendant une indisponibilité de la base.
    }

    try {
      blogPaths = (await getPublishedPosts()).map((post) => `/blog/${post.slug}`)
    } catch {
      // Le sitemap statique reste disponible pendant une indisponibilité de la base.
    }

    const paths = [...new Set([...staticPaths, ...portfolioPaths, ...blogPaths])]
    const urls = paths
      .map((path) => `  <url><loc>${escapeXml(`${SITE_URL}${path}`)}</loc></url>`)
      .join('\n')

    response.header('Content-Type', 'application/xml; charset=utf-8')
    response.header('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400')
    return response.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
  }
}

function escapeXml(value: string): string {
  return value.replace(/[<>&'\"]/g, (character) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    "'": '&apos;',
    '"': '&quot;',
  })[character] || character)
}
