// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { Editor } from '@tiptap/core'
import { createBlogEditorExtensions } from '../../inertia/lib/blog_editor_extensions.js'

let editor: Editor | null = null

afterEach(() => {
  editor?.destroy()
  editor = null
})

describe('blog editor extensions', () => {
  it('formats text and serializes headings', () => {
    editor = new Editor({ extensions: createBlogEditorExtensions(), content: '<p>Bonjour</p>' })
    editor.chain().selectAll().toggleBold().run()
    expect(editor.getHTML()).toContain('<strong>Bonjour</strong>')

    editor.commands.setContent('<p>Un titre</p>')
    editor.chain().selectAll().toggleHeading({ level: 2 }).run()
    expect(editor.getHTML()).toContain('<h2>Un titre</h2>')
  })

  it('creates an editable table with a header row', () => {
    editor = new Editor({ extensions: createBlogEditorExtensions(), content: '<p></p>' })
    expect(editor.commands.insertTable({ rows: 2, cols: 2, withHeaderRow: true })).toBe(true)
    expect(editor.getHTML()).toContain('<table')
    expect(editor.getHTML()).toContain('<th')
    expect(editor.getHTML()).toContain('<td')
  })

  it('serializes a privacy-enhanced YouTube embed', () => {
    editor = new Editor({ extensions: createBlogEditorExtensions(), content: '<p></p>' })
    expect(editor.commands.setYoutubeVideo({ src: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' })).toBe(true)
    expect(editor.getHTML()).toContain('youtube-nocookie.com/embed/dQw4w9WgXcQ')
  })

  it('loads and serializes legacy portfolio figures without losing their credit', () => {
    editor = new Editor({
      extensions: createBlogEditorExtensions(),
      content: '<figure class="portfolio-media" data-source-type="s3"><img src="https://cdn.test/a.webp" alt="Aperçu"><figcaption class="portfolio-media-credit"><a href="https://cdn.test/a.webp">S3 / a.webp</a></figcaption></figure>',
    })
    const html = editor.getHTML()
    expect(html).toContain('class="portfolio-media"')
    expect(html).toContain('data-source-type="s3"')
    expect(html).toContain('S3 / a.webp')
  })
})
