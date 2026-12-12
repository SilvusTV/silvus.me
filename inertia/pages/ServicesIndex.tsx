import { Link } from '@inertiajs/react'
import { ArrowRight } from 'lucide-react'
import { PageShell } from '../components/PageShell'
import { SeoHead } from '../components/SeoHead'
import { SITE_URL, breadcrumbJsonLd, personJsonLd } from '../lib/seo'
import { services } from '../lib/service_content'

export default function ServicesIndex() {
  return (
    <PageShell>
      <SeoHead
        title="Prestations freelance en développement web et régie live"
        description="Applications web, logiciels métier et API sur mesure. Régie OBS et vMix, direction technique, streaming esport et développement d’outils broadcast."
        path="/services"
        jsonLd={[
          personJsonLd,
          breadcrumbJsonLd([{ name: 'Accueil', path: '/' }, { name: 'Services', path: '/services' }]),
          {
            '@type': 'CollectionPage',
            '@id': `${SITE_URL}/services#collection`,
            name: 'Prestations de développement web et de régie live',
            url: `${SITE_URL}/services`,
            inLanguage: 'fr-FR',
          },
        ]}
      />
      <header className="mb-8 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">Services</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">Développement web et régie live</h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">Je développe des applications, des outils métier et des API. Pour les productions audiovisuelles, je prépare et opère des régies, assure la direction technique et crée des outils dédiés au direct.</p>
      </header>
      <div className="grid gap-5 md:grid-cols-2">
        {services.map((service) => (
          <article key={service.slug} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-700">{service.eyebrow}</p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-950"><Link href={`/services/${service.slug}`}>{service.title}</Link></h2>
            <p className="mt-3 flex-1 leading-7 text-slate-600">{service.description}</p>
            <Link href={`/services/${service.slug}`} aria-label={`Découvrir le service ${service.title}`} className="mt-6 inline-flex w-fit items-center gap-2 text-sm font-semibold text-slate-900 hover:underline">Découvrir le service <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
          </article>
        ))}
      </div>
      <aside className="mt-8 rounded-2xl bg-slate-900 p-6 text-slate-100">
        <h2 className="text-xl font-semibold">Votre besoin croise plusieurs périmètres ?</h2>
        <p className="mt-2 text-slate-300">Une première description du format et des contraintes suffit pour identifier le bon niveau d’intervention.</p>
        <Link href="/contact?source=services" className="mt-5 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900">Présenter le projet</Link>
      </aside>
    </PageShell>
  )
}
