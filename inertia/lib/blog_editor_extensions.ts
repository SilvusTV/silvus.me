import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import Youtube from '@tiptap/extension-youtube'
import { Placeholder } from '@tiptap/extensions'
import { mergeAttributes, Node } from '@tiptap/core'
import { responsiveImageProps } from './responsive_images'

export type RichImage = {
  src: string
  alt?: string
  creditUrl?: string
  creditLabel?: string
  sourceType?: string
}

export const PortfolioMedia = Node.create({
  name: 'portfolioMedia',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      src: { default: null }, alt: { default: '' }, creditUrl: { default: '' },
      creditLabel: { default: '' }, sourceType: { default: 'external' },
    }
  },
  parseHTML() {
    return [{
      tag: 'figure.portfolio-media',
      getAttrs: (element) => {
        if (!(element instanceof HTMLElement)) return false
        const image = element.querySelector('img')
        if (!image?.getAttribute('src')) return false
        const credit = element.querySelector('figcaption a')
        return {
          src: image.getAttribute('src'), alt: image.getAttribute('alt') || '',
          creditUrl: credit?.getAttribute('href') || '', creditLabel: credit?.textContent?.trim() || '',
          sourceType: element.dataset.sourceType || 'external',
        }
      },
    }]
  },
  renderHTML({ HTMLAttributes }) {
    const caption = HTMLAttributes.creditLabel
      ? ['figcaption', { class: 'portfolio-media-credit' },
          ['a', { href: HTMLAttributes.creditUrl || HTMLAttributes.src, target: '_blank', rel: 'noopener noreferrer' }, HTMLAttributes.creditLabel]]
      : null
    const { srcSet, ...responsive } = responsiveImageProps(HTMLAttributes.src)
    const children: any[] = [['img', {
      ...responsive, srcset: srcSet, alt: HTMLAttributes.alt || '', loading: 'lazy', decoding: 'async',
    }]]
    if (caption) children.push(caption)
    return ['figure', mergeAttributes({ class: 'portfolio-media', 'data-source-type': HTMLAttributes.sourceType }), ...children]
  },
})

const ResponsiveEditorImage = Image.extend({
  renderHTML({ HTMLAttributes }) {
    const { srcSet, ...responsive } = responsiveImageProps(HTMLAttributes.src)
    return ['img', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
      ...responsive,
      srcset: srcSet,
      loading: 'lazy',
      decoding: 'async',
    })]
  },
})

export function createBlogEditorExtensions() {
  return [
    StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
    PortfolioMedia,
    ResponsiveEditorImage.configure({ HTMLAttributes: { class: 'blog-content-image' } }),
    TableKit.configure({ table: { resizable: true } }),
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    Highlight.configure({ multicolor: false }),
    Youtube.configure({ controls: true, nocookie: true }),
    Placeholder.configure({ placeholder: 'Commence à écrire ton article…' }),
  ]
}
