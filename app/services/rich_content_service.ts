import sanitizeHtml from 'sanitize-html'

export type LegacyBlogSections = { context: string; what: string; how: string; why: string; result: string }

const sectionLabels: Array<[keyof LegacyBlogSections, string]> = [
  ['context', 'Contexte'], ['what', 'Ce que j’ai fait'], ['how', 'Comment'],
  ['why', 'Pourquoi'], ['result', 'Résultat'],
]

/** Converts historic JSON, plain text, Markdown-lite and HTML to canonical safe HTML. */
export function normalizeRichContent(content: string): string {
  const trimmed = content.replace(/\r\n?/g, '\n').replace(/\\n/g, '\n').trim()
  if (!trimmed) return ''
  const legacy = parseLegacySections(trimmed)
  const html = legacy
    ? sectionLabels.filter(([key]) => legacy[key].trim())
        .map(([key, label]) => `<h2>${label}</h2>${paragraphs(escapeHtml(legacy[key]))}`).join('')
    : /<\/?[a-z][\s\S]*>/i.test(trimmed)
      ? replaceMarkdownLinks(trimmed)
      : paragraphs(replaceMarkdownLinks(escapeHtml(trimmed)))
  return sanitizeRichHtml(html)
}

export function sanitizeRichHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      'p', 'br', 'h2', 'h3', 'h4', 'strong', 'em', 'u', 's', 'mark', 'a', 'blockquote',
      'ul', 'ol', 'li', 'pre', 'code', 'hr', 'img', 'figure', 'figcaption', 'table', 'thead',
      'tbody', 'tfoot', 'tr', 'th', 'td', 'div', 'span', 'iframe',
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel', 'title'], img: ['src', 'srcset', 'sizes', 'alt', 'title', 'width', 'height', 'loading', 'decoding'],
      figure: ['class', 'data-source-type'], figcaption: ['class'],
      iframe: ['src', 'width', 'height', 'allowfullscreen', 'allow', 'title', 'frameborder'],
      div: ['data-youtube-video', 'class'], '*': ['class', 'style'],
      th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https'], iframe: ['https'] },
    allowedIframeHostnames: ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com'],
    allowedStyles: { '*': { 'text-align': [/^left$/, /^center$/, /^right$/, /^justify$/] } },
    transformTags: {
      a: (_tag, attrs) => ({ tagName: 'a', attribs: { ...attrs, ...(attrs.target === '_blank' ? { rel: 'noopener noreferrer' } : {}) } }),
      img: (_tag, attrs) => ({ tagName: 'img', attribs: { ...attrs, loading: 'lazy', decoding: 'async' } }),
    },
    exclusiveFilter: (frame) => frame.tag === 'iframe' && !frame.attribs.src,
  }).trim()
}

export function plainTextFromRichContent(content: string): string {
  const blocks = normalizeRichContent(content).replace(/<\/(h[2-4]|p|li|blockquote|tr)>/gi, '$& ')
  return sanitizeHtml(blocks, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, ' ').trim()
}

function parseLegacySections(content: string): LegacyBlogSections | null {
  try {
    const parsed = JSON.parse(content) as Partial<LegacyBlogSections>
    if (sectionLabels.every(([key]) => typeof parsed[key] === 'string')) return parsed as LegacyBlogSections
  } catch { /* not legacy JSON */ }
  return null
}

function paragraphs(value: string): string {
  return value.trim().split(/\n{2,}/).filter(Boolean)
    .map((block) => `<p>${block.replace(/\n/g, '<br>')}</p>`).join('')
}

function replaceMarkdownLinks(value: string): string {
  return value.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>')
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}
