import type { HttpContext } from '@adonisjs/core/http'
import {
  getPublicPortfolioEntries,
  getPublicPortfolioEntry,
  journey,
} from '#controllers/http/portfolio_controller'
import { getPublishedPost, getPublishedPosts } from '#controllers/http/blog_posts_controller'

const serviceSlugs = new Set([
  'developpement-web-freelance',
  'direction-technique-production-live',
  'regie-obs-vmix-freelance',
  'developpement-outils-broadcast',
  'production-streaming-esport',
])

export default class PagesController {
  intro({ inertia }: HttpContext) {
    const renderer = inertia as any
    return renderer.render('Intro', {})
  }

  async portfolio({ inertia }: HttpContext) {
    const renderer = inertia as any
    try {
      return renderer.render('Portfolio', { entries: await getPublicPortfolioEntries() })
    } catch {
      return renderer.render('Portfolio', {
        entries: [],
        loadError: 'Impossible de charger le portfolio pour le moment.',
      })
    }
  }

  async portfolioShow({ inertia, params, response }: HttpContext) {
    const renderer = inertia as any
    try {
      const entry = await getPublicPortfolioEntry(params.slug)
      if (!entry) {
        response.status(404)
        return renderer.render('NotFound', { requestedPath: `/portfolio/${params.slug}` })
      }
      return renderer.render('PortfolioDetail', { entry })
    } catch {
      response.status(503)
      return renderer.render('NotFound', {
        requestedPath: `/portfolio/${params.slug}`,
        temporary: true,
      })
    }
  }

  journey({ inertia }: HttpContext) {
    const renderer = inertia as any
    return renderer.render('Journey', { data: journey })
  }

  async blogIndex({ inertia }: HttpContext) {
    const renderer = inertia as any
    try {
      return renderer.render('BlogIndex', { posts: await getPublishedPosts() })
    } catch {
      return renderer.render('BlogIndex', {
        posts: [],
        loadError: 'Impossible de charger les articles pour le moment.',
      })
    }
  }

  async blogShow({ inertia, params, response }: HttpContext) {
    const renderer = inertia as any
    try {
      const post = await getPublishedPost(params.slug)
      if (!post) {
        response.status(404)
        return renderer.render('NotFound', { requestedPath: `/blog/${params.slug}` })
      }
      return renderer.render('BlogShow', { post })
    } catch {
      response.status(503)
      return renderer.render('NotFound', {
        requestedPath: `/blog/${params.slug}`,
        temporary: true,
      })
    }
  }

  contact({ inertia, request }: HttpContext) {
    const renderer = inertia as any
    const { source, post, subject } = request.qs()
    return renderer.render('Contact', {
      prefill: {
        sourcePage: typeof source === 'string' ? source.trim().slice(0, 120) || 'contact' : 'contact',
        relatedPostSlug: typeof post === 'string' ? post.trim().slice(0, 220) || undefined : undefined,
        subject: typeof subject === 'string' ? subject.trim().slice(0, 255) : '',
      },
    })
  }

  services({ inertia }: HttpContext) {
    const renderer = inertia as any
    return renderer.render('ServicesIndex', {})
  }

  serviceShow({ inertia, params, response }: HttpContext) {
    const renderer = inertia as any
    if (!serviceSlugs.has(params.slug)) {
      response.status(404)
      return renderer.render('NotFound', { requestedPath: `/services/${params.slug}` })
    }
    return renderer.render('ServiceShow', { slug: params.slug })
  }

  adminLogin({ inertia }: HttpContext) {
    const renderer = inertia as any
    return renderer.render('AdminLogin', {})
  }

  adminHome({ inertia }: HttpContext) {
    const renderer = inertia as any
    return renderer.render('AdminHome', {})
  }

  adminBlog({ inertia }: HttpContext) {
    const renderer = inertia as any
    return renderer.render('AdminBlog', {})
  }

  adminPortfolio({ inertia }: HttpContext) {
    const renderer = inertia as any
    return renderer.render('AdminPortfolio', {})
  }

  adminS3({ inertia }: HttpContext) {
    const renderer = inertia as any
    return renderer.render('AdminS3', {})
  }
}
