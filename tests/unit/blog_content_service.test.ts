import { describe, expect, it } from 'vitest'
import {
  normalizeBlogContent,
  plainTextFromBlogContent,
  sanitizeBlogHtml,
} from '../../app/services/blog_content_service.js'

describe('blog rich content', () => {
  it('converts legacy section JSON into structured HTML without losing content', () => {
    const legacy = JSON.stringify({
      context: 'Un contexte utile',
      what: 'Une réalisation',
      how: 'Avec méthode',
      why: 'Pour progresser',
      result: 'Un résultat mesurable',
    })

    const html = normalizeBlogContent(legacy)

    expect(html).toContain('<h2>Contexte</h2>')
    expect(html).toContain('<p>Un contexte utile</p>')
    expect(html).toContain('<h2>Résultat</h2>')
    expect(html).toContain('<p>Un résultat mesurable</p>')
  })

  it('turns plain text into paragraphs and preserves line breaks', () => {
    expect(normalizeBlogContent('Premier bloc\nsuite\n\nDeuxième bloc')).toBe(
      '<p>Premier bloc<br />suite</p><p>Deuxième bloc</p>'
    )
  })

  it('removes scripts, event handlers and unsafe URL schemes', () => {
    const html = sanitizeBlogHtml(`
      <script>alert('xss')</script>
      <p onclick="alert(1)">Texte</p>
      <img src="javascript:alert(1)" onerror="alert(1)">
      <a href="javascript:alert(1)" target="_blank">Lien</a>
    `)

    expect(html).not.toContain('<script')
    expect(html).not.toContain('onclick')
    expect(html).not.toContain('onerror')
    expect(html).not.toContain('javascript:')
    expect(html).toContain('rel="noopener noreferrer"')
  })

  it('keeps supported rich blocks including tables and trusted YouTube embeds', () => {
    const html = sanitizeBlogHtml(`
      <h2 style="text-align:center">Titre</h2>
      <table><tbody><tr><th>Nom</th><td>Valeur</td></tr></tbody></table>
      <div data-youtube-video><iframe src="https://www.youtube-nocookie.com/embed/abc" allowfullscreen></iframe></div>
    `)

    expect(html).toContain('<table>')
    expect(html).toContain('text-align:center')
    expect(html).toContain('youtube-nocookie.com/embed/abc')
    expect(html).toContain('allowfullscreen')
  })

  it('rejects iframes from untrusted hosts', () => {
    const html = sanitizeBlogHtml('<iframe src="https://example.com/embed/attack"></iframe>')
    expect(html).not.toContain('<iframe')
  })

  it('extracts readable plain text for reading-time calculations', () => {
    expect(plainTextFromBlogContent('<h2>Bonjour</h2><p>Un <strong>article</strong> utile.</p>')).toBe(
      'Bonjour Un article utile.'
    )
  })

  it('preserves portfolio media, credits and source metadata', () => {
    const input = '<figure class="portfolio-media" data-source-type="s3"><img src="https://cdn.test/image.webp" alt="Démo"><figcaption class="portfolio-media-credit"><a href="https://cdn.test/image.webp" target="_blank">Crédit</a></figcaption></figure>'
    const html = normalizeBlogContent(input)
    expect(html).toContain('class="portfolio-media"')
    expect(html).toContain('data-source-type="s3"')
    expect(html).toContain('class="portfolio-media-credit"')
    expect(normalizeBlogContent(html)).toBe(html)
  })
})
