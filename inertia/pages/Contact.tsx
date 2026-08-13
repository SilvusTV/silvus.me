import { useMemo, useState, type FormEvent } from 'react'
import { PageShell } from '../components/PageShell'
import { SeoHead } from '../components/SeoHead'
import { apiSend } from '../lib/api'
import { SITE_URL, breadcrumbJsonLd, personJsonLd } from '../lib/seo'

type ContactForm = {
  name: string
  email: string
  subject?: string
  message: string
  sourcePage?: string
  relatedPostSlug?: string
}

export default function Contact() {
  const query = useMemo(
    () => new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search),
    []
  )
  const [status, setStatus] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState<ContactForm>({
    name: '',
    email: '',
    subject: query.get('subject') || '',
    message: query.get('post') ? `Bonjour, je te contacte au sujet de l’article « ${query.get('post')} ».` : '',
    sourcePage: query.get('source') || 'contact',
    relatedPostSlug: query.get('post') || undefined
  })

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setStatus('')

    try {
      await apiSend('/api/contact', 'POST', form)
      setStatus('Message envoyé. Je reviens vers vous rapidement.')
      setForm((current) => ({
        ...current,
        message: '',
        subject: current.relatedPostSlug ? current.subject : ''
      }))
    } catch {
      setStatus('Erreur pendant l’envoi. Réessayez dans un instant.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageShell>
      <SeoHead
        title="Contact - Projet broadcast, streaming ou outil live"
        description="Présentez votre besoin de direction technique, régie OBS/vMix, streaming esport ou développement d’outil broadcast à Hugo Combe."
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
      <section className="mb-6 grid gap-2">
        <h1 className="text-3xl font-semibold text-slate-900">Contact</h1>
        <p className="max-w-2xl text-slate-600">
          Besoin de direction technique, de régie live ou d’une intégration sur mesure ? Décrivez le format,
          les échéances et les contraintes principales pour obtenir une première réponse cadrée.
        </p>
      </section>

      <section aria-labelledby="contact-scope" className="mb-6 grid max-w-2xl gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 text-sm text-slate-600">
        <h2 id="contact-scope" className="text-lg font-semibold text-slate-900">Informations utiles pour démarrer</h2>
        <p>Type de production, date ou période, nombre de flux ou de setups, outils déjà en place et principal risque à traiter.</p>
        <p>Les missions peuvent couvrir la préparation, l’exploitation le jour J, la fiabilisation ou le développement d’un outil dédié.</p>
      </section>

      <form onSubmit={onSubmit} className="grid max-w-2xl gap-3 rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm">
        <label htmlFor="contact-name" className="text-sm font-medium text-slate-800">Nom</label>
        <input
          id="contact-name"
          name="name"
          autoComplete="name"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-800"
          placeholder="Nom"
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
          required
        />
        <label htmlFor="contact-email" className="text-sm font-medium text-slate-800">Adresse e-mail</label>
        <input
          id="contact-email"
          name="email"
          autoComplete="email"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-800"
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
          required
        />
        <label htmlFor="contact-subject" className="text-sm font-medium text-slate-800">Sujet ou contexte <span className="font-normal text-slate-500">(optionnel)</span></label>
        <input
          id="contact-subject"
          name="subject"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-800"
          placeholder="Sujet ou contexte (optionnel)"
          value={form.subject}
          onChange={(event) => setForm({ ...form, subject: event.target.value })}
        />
        <label htmlFor="contact-message" className="text-sm font-medium text-slate-800">Message</label>
        <textarea
          id="contact-message"
          name="message"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-800"
          placeholder="Décrivez votre production, vos contraintes et l’échéance visée."
          rows={7}
          value={form.message}
          onChange={(event) => setForm({ ...form, message: event.target.value })}
          required
        />
        <button className="dark-action w-fit rounded-full bg-slate-900 px-5 py-2 text-slate-50 disabled:opacity-60" disabled={submitting} type="submit">
          {submitting ? 'Envoi…' : 'Envoyer'}
        </button>
      </form>

      {status ? <p role="status" aria-live="polite" className="mt-4 text-sm text-slate-600">{status}</p> : null}

      <ul className="mt-6 grid gap-2 text-sm text-slate-700">
        <li>
          <a className="underline" href="https://x.com/silvus_tv" target="_blank" rel="noreferrer">
            Twitter / X
          </a>
        </li>
        <li>
          <a className="underline" href="https://www.instagram.com/silvus_tv/" target="_blank" rel="noreferrer">
            Instagram
          </a>
        </li>
        <li>
          <a className="underline" href="https://www.linkedin.com/in/cmbhugo/" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </li>
      </ul>
    </PageShell>
  )
}
