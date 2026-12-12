export const SITE_URL = 'https://silvus.me'
export const SITE_NAME = 'Silvus'
export const AUTHOR_NAME = 'Hugo Combe'
export const DEFAULT_SOCIAL_IMAGE = `${SITE_URL}/images/og-silvus.svg`

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path
  const normalized = path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}`
  return `${SITE_URL}${normalized}`
}

export function trimDescription(value: string, maxLength = 165): string {
  const normalized = value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  if (normalized.length <= maxLength) return normalized
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export const personJsonLd = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#hugo-combe`,
  name: AUTHOR_NAME,
  url: SITE_URL,
  image: `${SITE_URL}/images/icon.png`,
  jobTitle: 'Développeur web full stack et régisseur live freelance',
  sameAs: [
    'https://www.linkedin.com/in/cmbhugo/',
    'https://x.com/silvus_tv',
    'https://www.instagram.com/silvus_tv/',
  ],
  knowsAbout: [
    'Développement web full stack',
    'Logiciels métier et API',
    'Direction technique de production live',
    'OBS Studio',
    'vMix',
    'Streaming esport',
    'Développement d’outils broadcast',
  ],
}
