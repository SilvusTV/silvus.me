import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class SeoHeadersMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const host = (ctx.request.header('host') || '').split(':')[0].toLowerCase()
    const forwardedProtocol = ctx.request.header('x-forwarded-proto')?.split(',')[0].trim().toLowerCase()
    const protocol = forwardedProtocol || ctx.request.protocol()

    if (host === 'www.silvus.me' || (host === 'silvus.me' && protocol === 'http')) {
      const destinationPath = ctx.request.url(true).replace(/^\/journey(?=\?|$)/, '/parcours')
      ctx.response.status(308)
      ctx.response.header('Location', `https://silvus.me${destinationPath}`)
      return ctx.response.send(null)
    }

    await next()

    ctx.response.header('X-Content-Type-Options', 'nosniff')
    ctx.response.header('X-Frame-Options', 'SAMEORIGIN')
    ctx.response.header('Referrer-Policy', 'strict-origin-when-cross-origin')
    ctx.response.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    ctx.response.header('Content-Security-Policy', "base-uri 'self'; frame-ancestors 'self'; object-src 'none'")
    if (host === 'silvus.me' && protocol === 'https') {
      ctx.response.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
    }

    const path = ctx.request.url().split('?')[0]
    if (path.startsWith('/admin') || path.startsWith('/api/')) {
      ctx.response.header('X-Robots-Tag', 'noindex, nofollow')
    }

    if (/\/assets\/.*-[a-zA-Z0-9_-]{8,}\.(?:css|js|woff2?|png|jpe?g|webp|svg)$/.test(path)) {
      ctx.response.header('Cache-Control', 'public, max-age=31536000, immutable')
    }
  }
}
