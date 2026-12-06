import { Link } from '@inertiajs/react'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { PageShell } from '../components/PageShell'
import { SeoHead } from '../components/SeoHead'
import { SITE_URL, breadcrumbJsonLd, personJsonLd } from '../lib/seo'
import { findService, services } from '../lib/service_content'

export default function ServiceShow({ slug }: { slug: string }) {
  const service = findService(slug)
  if (!service) return null
  const path = `/services/${service.slug}`
  const related = services.filter((candidate) => candidate.slug !== service.slug).slice(0, 3)

  return (
    <PageShell>
      <SeoHead
        title={`${service.title} - Hugo Combe`}
        description={service.description}
        path={path}
        jsonLd={[
          personJsonLd,
          breadcrumbJsonLd([
            { name: 'Accueil', path: '/' },
            { name: 'Services', path: '/services' },
            { name: service.shortTitle, path },
          ]),
          {
            '@type': 'Service',
            '@id': `${SITE_URL}${path}#service`,
            name: service.title,
            description: service.description,
            url: `${SITE_URL}${path}`,
            provider: { '@id': `${SITE_URL}/#hugo-combe` },
            areaServed: { '@type': 'Country', name: 'France' },
            serviceType: service.shortTitle,
          },
        ]}
      />
      <Link href="/services" className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-slate-600"><ArrowLeft className="h-4 w-4" /> Tous les services</Link>
      <article>
        <header className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">{service.eyebrow}</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">{service.title}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600">{service.introduction}</p>
          <Link href={`/contact?source=service&subject=${encodeURIComponent(service.title)}`} className="dark-action mt-7 inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white">Échanger sur cette mission</Link>
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-2xl font-semibold text-slate-950">Dans quelles situations intervenir ?</h2>
            <ul className="mt-5 grid gap-4">
              {service.situations.map((item) => <li key={item} className="flex gap-3 leading-7 text-slate-600"><CheckCircle2 aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-cyan-700" />{item}</li>)}
            </ul>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-2xl font-semibold text-slate-950">Livrables possibles</h2>
            <ul className="mt-5 grid gap-4">
              {service.deliverables.map((item) => <li key={item} className="flex gap-3 leading-7 text-slate-600"><CheckCircle2 aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-emerald-700" />{item}</li>)}
            </ul>
          </section>
        </div>

        <section className="mt-8 rounded-3xl border border-slate-200 bg-slate-50/70 p-7">
          <h2 className="text-2xl font-semibold text-slate-950">Méthode de travail</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4" role="list">
            {service.process.map((step, index) => (
              <li key={step.title} className="rounded-2xl bg-white p-5 shadow-sm">
                <span aria-hidden="true" className="font-mono text-xs font-semibold text-cyan-700">{index + 1}.</span>
                <h3 className="mt-2 font-semibold text-slate-950">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{step.description}</p>
              </li>
            ))}
          </ol>
        </section>
      </article>

      <nav aria-label="Services associés" className="mt-8">
        <h2 className="text-xl font-semibold text-slate-950">Services associés</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {related.map((item) => <Link key={item.slug} href={`/services/${item.slug}`} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-800">{item.shortTitle}</Link>)}
        </div>
      </nav>
    </PageShell>
  )
}
