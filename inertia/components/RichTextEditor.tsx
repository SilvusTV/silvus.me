import { EditorContent, useEditor } from '@tiptap/react'
import DOMPurify from 'dompurify'
import {
  AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Braces, Code2, Eye,
  Heading2, Heading3, Highlighter, ImagePlus, Italic, Link2, List, ListOrdered,
  Minus, Pilcrow, Quote, Redo2, Strikethrough, Table2, Underline, Undo2, Upload,
  Video as YoutubeIcon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ComponentType } from 'react'
import { createBlogEditorExtensions, type RichImage } from '../lib/blog_editor_extensions'

type RichTextEditorProps = {
  value: string
  onChange: (value: string) => void
  onUploadImage?: (file: File) => Promise<string>
  onBrowseImages?: (insert: (image: RichImage) => void) => void
  disabled?: boolean
}

type ViewMode = 'visual' | 'preview' | 'html'

export function RichTextEditor({ value, onChange, onUploadImage, onBrowseImages, disabled }: RichTextEditorProps) {
  const [mode, setMode] = useState<ViewMode>('visual')
  const [uploading, setUploading] = useState(false)
  const [, setEditorRevision] = useState(0)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const userInteractedRef = useRef(false)
  const safePreview = useMemo(() => DOMPurify.sanitize(value, {
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'target'],
  }), [value])

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: createBlogEditorExtensions(),
    content: value || '<p></p>',
    editorProps: {
      attributes: {
        class: 'blog-rich min-h-[520px] px-6 py-5 outline-none',
        spellcheck: 'true',
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      if (userInteractedRef.current) onChange(currentEditor.getHTML())
    },
    onSelectionUpdate: () => setEditorRevision((revision) => revision + 1),
  })

  useEffect(() => {
    if (!editor) return
    editor.setEditable(!disabled)
  }, [disabled, editor])

  useEffect(() => {
    if (!editor || mode !== 'visual') return
    if (editor.getHTML() !== value) editor.commands.setContent(value || '<p></p>', { emitUpdate: false })
  }, [editor, mode, value])

  function setLink() {
    if (!editor) return
    const previousUrl = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('Adresse du lien (vide pour supprimer)', previousUrl || 'https://')
    if (url === null) return
    if (!url.trim()) editor.chain().focus().extendMarkRange('link').unsetLink().run()
    else editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim(), target: '_blank' }).run()
  }

  function addExternalImage() {
    if (!editor) return
    const src = window.prompt('Adresse HTTPS de l’image')?.trim()
    if (!src) return
    const alt = window.prompt('Description de l’image (texte alternatif)')?.trim() || ''
    editor.chain().focus().setImage({ src, alt }).run()
  }

  function addYoutube() {
    if (!editor) return
    const src = window.prompt('Adresse de la vidéo YouTube')?.trim()
    if (src) editor.commands.setYoutubeVideo({ src })
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !editor || !onUploadImage) return
    setUploading(true)
    try {
      const src = await onUploadImage(file)
      editor.chain().focus().setImage({ src, alt: file.name }).run()
    } finally {
      setUploading(false)
    }
  }

  function browseImages() {
    if (!editor || !onBrowseImages) return
    onBrowseImages((image) => {
      editor.chain().focus().insertContent({ type: 'portfolioMedia', attrs: image }).run()
    })
  }

  const modes: Array<{ id: ViewMode; label: string; icon: ComponentType<{ className?: string }> }> = [
    { id: 'visual', label: 'Éditeur', icon: Pilcrow },
    { id: 'preview', label: 'Aperçu', icon: Eye },
    { id: 'html', label: 'HTML', icon: Braces },
  ]

  return (
    <div
      className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm"
      onPointerDownCapture={() => { userInteractedRef.current = true }}
      onKeyDownCapture={() => { userInteractedRef.current = true }}
      onBeforeInputCapture={() => { userInteractedRef.current = true }}
      onPasteCapture={() => { userInteractedRef.current = true }}
      onDropCapture={() => { userInteractedRef.current = true }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
        <div className="flex rounded-lg border border-slate-200 bg-white p-1">
          {modes.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => setMode(id)} className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium ${mode === id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500">{editor?.storage.characterCount?.characters?.() || stripHtml(value).length} caractères</span>
      </div>

      {mode === 'visual' ? (
        <>
          <div className="sticky top-0 z-10 flex flex-wrap gap-1 border-b border-slate-200 bg-white/95 p-2 backdrop-blur">
            <Tool icon={Undo2} label="Annuler" onClick={() => editor?.chain().focus().undo().run()} disabled={!editor?.can().undo()} />
            <Tool icon={Redo2} label="Rétablir" onClick={() => editor?.chain().focus().redo().run()} disabled={!editor?.can().redo()} />
            <Separator />
            <Tool icon={Pilcrow} label="Paragraphe" active={editor?.isActive('paragraph')} onClick={() => editor?.chain().focus().setParagraph().run()} />
            <Tool icon={Heading2} label="Titre 2" active={editor?.isActive('heading', { level: 2 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} />
            <Tool icon={Heading3} label="Titre 3" active={editor?.isActive('heading', { level: 3 })} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} />
            <Separator />
            <Tool icon={Bold} label="Gras" active={editor?.isActive('bold')} onClick={() => editor?.chain().focus().toggleBold().run()} />
            <Tool icon={Italic} label="Italique" active={editor?.isActive('italic')} onClick={() => editor?.chain().focus().toggleItalic().run()} />
            <Tool icon={Underline} label="Souligné" active={editor?.isActive('underline')} onClick={() => editor?.chain().focus().toggleUnderline().run()} />
            <Tool icon={Strikethrough} label="Barré" active={editor?.isActive('strike')} onClick={() => editor?.chain().focus().toggleStrike().run()} />
            <Tool icon={Highlighter} label="Surligner" active={editor?.isActive('highlight')} onClick={() => editor?.chain().focus().toggleHighlight().run()} />
            <Tool icon={Code2} label="Code" active={editor?.isActive('code')} onClick={() => editor?.chain().focus().toggleCode().run()} />
            <Tool icon={Link2} label="Lien" active={editor?.isActive('link')} onClick={setLink} />
            <Separator />
            <Tool icon={List} label="Liste" active={editor?.isActive('bulletList')} onClick={() => editor?.chain().focus().toggleBulletList().run()} />
            <Tool icon={ListOrdered} label="Liste numérotée" active={editor?.isActive('orderedList')} onClick={() => editor?.chain().focus().toggleOrderedList().run()} />
            <Tool icon={Quote} label="Citation" active={editor?.isActive('blockquote')} onClick={() => editor?.chain().focus().toggleBlockquote().run()} />
            <Tool icon={Code2} label="Bloc de code" active={editor?.isActive('codeBlock')} onClick={() => editor?.chain().focus().toggleCodeBlock().run()} />
            <Tool icon={Minus} label="Séparateur" onClick={() => editor?.chain().focus().setHorizontalRule().run()} />
            <Separator />
            <Tool icon={AlignLeft} label="Aligner à gauche" active={editor?.isActive({ textAlign: 'left' })} onClick={() => editor?.chain().focus().setTextAlign('left').run()} />
            <Tool icon={AlignCenter} label="Centrer" active={editor?.isActive({ textAlign: 'center' })} onClick={() => editor?.chain().focus().setTextAlign('center').run()} />
            <Tool icon={AlignRight} label="Aligner à droite" active={editor?.isActive({ textAlign: 'right' })} onClick={() => editor?.chain().focus().setTextAlign('right').run()} />
            <Tool icon={AlignJustify} label="Justifier" active={editor?.isActive({ textAlign: 'justify' })} onClick={() => editor?.chain().focus().setTextAlign('justify').run()} />
            <Separator />
            <Tool icon={ImagePlus} label="Image externe" onClick={addExternalImage} />
            {onUploadImage ? <Tool icon={Upload} label={uploading ? 'Envoi…' : 'Importer une image'} onClick={() => fileInputRef.current?.click()} disabled={uploading} /> : null}
            {onBrowseImages ? <Tool icon={ImagePlus} label="Bibliothèque d’images" onClick={browseImages} /> : null}
            <Tool icon={YoutubeIcon} label="Vidéo YouTube" onClick={addYoutube} />
            <Tool icon={Table2} label="Insérer un tableau" onClick={() => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
          </div>
          <EditorContent editor={editor} />
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={uploadImage} />
        </>
      ) : null}

      {mode === 'preview' ? <div className="blog-rich min-h-[520px] px-6 py-5" dangerouslySetInnerHTML={{ __html: safePreview }} /> : null}

      {mode === 'html' ? (
        <textarea value={value} onChange={(event) => onChange(event.target.value)} spellCheck={false} className="min-h-[520px] w-full resize-y bg-slate-950 p-5 font-mono text-sm leading-6 text-slate-100 outline-none" />
      ) : null}
    </div>
  )
}

function Tool({ icon: Icon, label, onClick, active, disabled }: { icon: ComponentType<{ className?: string }>; label: string; onClick: () => void; active?: boolean; disabled?: boolean }) {
  return <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onClick={onClick} className={`rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-30 ${active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}><Icon className="h-4 w-4" /></button>
}

function Separator() {
  return <span className="mx-1 h-8 w-px bg-slate-200" aria-hidden="true" />
}

function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}
