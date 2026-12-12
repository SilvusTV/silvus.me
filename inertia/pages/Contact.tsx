import { useRef, useState, type FormEvent } from 'react'
import { PageShell } from '../components/PageShell'
import { SeoHead } from '../components/SeoHead'
import { ApiError, apiSend } from '../lib/api'
import { SITE_URL, breadcrumbJsonLd, personJsonLd } from '../lib/seo'

type Prefill = {
  sourcePage: string
  relatedPostSlug?: string
  subject: string
}

const fieldMessages = {
  name: 'Saisissez un nom d’au moins 2 caractères.',
  email: 'Saisissez une adresse e-mail valide.',
  subject: 'Le sujet est limité à 255 caractères.',
  message: 'Votre message doit contenir au moins 15 caractères.',
}
type Field = keyof typeof fieldMessages
type FieldErrors = Partial<typeof fieldMessages>

const inputClass = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 aria-invalid:border-rose-600'
const socialLinks = [
  { href: 'https://www.linkedin.com/in/cmbhugo/', label: 'LinkedIn' },
  { href: 'https://www.instagram.com/silvus_tv/', label: 'Instagram' },
  { href: 'https://x.com/silvus_tv', label: 'X / Twitter' },
]

export default function Contact({ prefill }: { prefill: Prefill }) {
  return (
    <PageShell>
      <SeoHead
        title="Contact – Projet web ou audiovisuel avec Hugo Combe"
        description="Contactez Hugo Combe pour une application web, un outil métier, une intégration API ou une mission de régie live et de direction technique."
        path="/contact"
        jsonLd={[
          personJsonLd,
          breadcrumbJsonLd([{ name: 'Accueil', path: '/' }, { name: 'Contact', path: '/contact' }]),
          {
            '@type': 'ContactPage',
            '@id': `${SITE_URL}/contact#page`,
            name: 'Contacter Hugo Combe',
            url: `${SITE_URL}/contact`,
            inLanguage: 'fr-FR',
            mainEntity: { '@id': `${SITE_URL}/#hugo-combe` },
          },
        ]}
      />
      <header className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Contact</h1>
        <p className="mt-2 max-w-2xl text-slate-600">Parlons de votre application web, de votre outil métier ou de votre production en direct.</p>
      </header>

      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ContactForm key={JSON.stringify(prefill)} prefill={prefill} />

        <aside className="rounded-2xl border border-slate-200 bg-white/80 p-5 text-sm text-slate-600 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900">Ce qui m’aide à vous répondre</h2>
          <p className="mt-2 leading-6">Décrivez votre besoin, votre échéance et les outils déjà en place. Pour un projet web, précisez qui utilisera l’application. Pour un direct, indiquez le format, la date et le nombre de sources si vous le connaissez.</p>
          <ul aria-label="Retrouvez-moi sur les réseaux" className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-200 pt-4">
            {socialLinks.map(({ href, label }) => (
              <li key={href}><a className="font-medium text-slate-700 underline underline-offset-4 hover:text-slate-950" href={href} target="_blank" rel="noreferrer">{label}</a></li>
            ))}
          </ul>
        </aside>
      </div>
    </PageShell>
  )
}

function ContactForm({ prefill }: { prefill: Prefill }) {
  const sending = useRef(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<'success' | 'error' | null>(null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return

    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const subject = String(data.get('subject') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()
    const emailInput = form.elements.namedItem('email') as HTMLInputElement
    const nextErrors: FieldErrors = {}

    setStatus(null)
    if (name.length < 2) nextErrors.name = fieldMessages.name
    if (!email || emailInput.validity.typeMismatch) nextErrors.email = fieldMessages.email
    if (message.length < 15) nextErrors.message = fieldMessages.message

    function showErrors(fieldErrors: FieldErrors) {
      setErrors(fieldErrors)
      const firstField = Object.keys(fieldMessages).find((field) => fieldErrors[field as Field])
      if (firstField) requestAnimationFrame(() => document.getElementById(`contact-${firstField}`)?.focus())
    }

    if (Object.keys(nextErrors).length) {
      showErrors(nextErrors)
      return
    }

    setErrors({})
    sending.current = true
    setSubmitting(true)
    try {
      await apiSend('/api/contact', 'POST', { ...prefill, name, email, subject, message })
      form.reset()
      setStatus('success')
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        const serverErrors: FieldErrors = {}
        for (const field of Object.keys(fieldMessages) as Field[]) {
          if (error.fields.includes(field)) serverErrors[field] = fieldMessages[field]
        }
        if (Object.keys(serverErrors).length) {
          showErrors(serverErrors)
          return
        }
      }
      setStatus('error')
    } finally {
      sending.current = false
      setSubmitting(false)
    }
  }

  return (
    <form action="/api/contact" method="post" noValidate onSubmit={onSubmit} className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm sm:p-6">
      <fieldset disabled={submitting} className="min-w-0 space-y-4">
        <legend className="sr-only">Votre message</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <ContactField name="name" label="Nom" error={errors.name}>
            <input id="contact-name" name="name" autoComplete="name" minLength={2} maxLength={120} required className={inputClass} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} />
          </ContactField>
          <ContactField name="email" label="Adresse e-mail" error={errors.email}>
            <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required className={inputClass} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} />
          </ContactField>
        </div>
        <ContactField name="subject" label="Sujet" error={errors.subject} optional>
          <input id="contact-subject" name="subject" defaultValue={prefill.subject} maxLength={255} className={inputClass} aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? 'contact-subject-error' : undefined} />
        </ContactField>
        <ContactField name="message" label="Message" error={errors.message}>
          <textarea id="contact-message" name="message" rows={6} minLength={15} maxLength={5000} required placeholder="Décrivez votre besoin en quelques phrases." className={`${inputClass} resize-y`} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} />
        </ContactField>
        <button className="dark-action min-h-11 rounded-full bg-slate-900 px-5 text-sm font-medium hover:bg-slate-700 disabled:opacity-60" type="submit">
          {submitting ? 'Envoi en cours…' : 'Envoyer le message'}
        </button>
      </fieldset>
      <div role="status">
        {status === 'success' && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">Merci, votre message a été envoyé.</p>}
        {status === 'error' && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-900">L’envoi est momentanément indisponible. Votre texte est toujours dans le formulaire. Vous pouvez réessayer ou <a href={socialLinks[0].href} className="underline underline-offset-2">me contacter sur LinkedIn</a>.</p>}
      </div>
    </form>
  )
}

function ContactField({ name, label, error, optional, children }: {
  name: Field
  label: string
  error?: string
  optional?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor={`contact-${name}`} className="text-sm font-medium text-slate-800">
        {label}{optional && <span className="font-normal text-slate-500"> (facultatif)</span>}
      </label>
      {children}
      {error && <p id={`contact-${name}-error`} className="text-sm text-rose-700">{error}</p>}
    </div>
  )
}
