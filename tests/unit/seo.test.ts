import { describe, expect, it } from 'vitest'
import { absoluteUrl, breadcrumbJsonLd, trimDescription } from '../../inertia/lib/seo.js'
import { services } from '../../inertia/lib/service_content.js'

describe('SEO helpers', () => {
  it('builds stable absolute canonicals without trailing slashes', () => {
    expect(absoluteUrl('/')).toBe('https://silvus.me/')
    expect(absoluteUrl('/portfolio/')).toBe('https://silvus.me/portfolio')
    expect(absoluteUrl('blog/article')).toBe('https://silvus.me/blog/article')
  })

  it('normalizes markup and caps descriptions at 165 characters', () => {
    const description = trimDescription(`<p>${'production live '.repeat(20)}</p>`)
    expect(description).not.toContain('<p>')
    expect(description.length).toBeLessThanOrEqual(165)
    expect(description.endsWith('…')).toBe(true)
  })

  it('numbers breadcrumbs and uses absolute item URLs', () => {
    const breadcrumb = breadcrumbJsonLd([
      { name: 'Accueil', path: '/' },
      { name: 'Portfolio', path: '/portfolio' },
    ])
    expect(breadcrumb.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://silvus.me/' },
      { '@type': 'ListItem', position: 2, name: 'Portfolio', item: 'https://silvus.me/portfolio' },
    ])
  })
})

describe('service landing pages', () => {
  it('lists the web development and broadcast service pages with unique slugs', () => {
    expect(services.map((service) => service.slug).sort()).toEqual([
      'developpement-outils-broadcast',
      'developpement-web-freelance',
      'direction-technique-production-live',
      'production-streaming-esport',
      'regie-obs-vmix-freelance',
    ])
  })

  it('use unique metadata within search snippet limits', () => {
    expect(new Set(services.map((service) => service.title)).size).toBe(services.length)
    expect(new Set(services.map((service) => service.description)).size).toBe(services.length)
    for (const service of services) {
      expect(service.description.length).toBeGreaterThanOrEqual(100)
      expect(service.description.length).toBeLessThanOrEqual(165)
      expect(service.situations.length).toBeGreaterThanOrEqual(3)
      expect(service.deliverables.length).toBeGreaterThanOrEqual(4)
    }
  })
})
