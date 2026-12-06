import { Link, usePage } from '@inertiajs/react'
import { PageShell } from '../components/PageShell'
import { SeoHead } from '../components/SeoHead'
import { responsiveImageProps } from '../lib/responsive_images'
import { SITE_URL, personJsonLd } from '../lib/seo'

export default function Intro() {
  const { s3Config } = usePage().props as any
  const heroImageUrl = `${s3Config.publicUrl}/${s3Config.bucket}/static/1920w-index-hero_personnal.webp`

  return (
    <PageShell>
      <SeoHead
        title="Freelance broadcast & streaming - Hugo Combe"
        description="Direction technique, régie OBS/vMix et développement d’outils pour productions live, streamers et événements esport."
        path="/"
        jsonLd={[
          personJsonLd,
          {
            '@type': 'WebSite',
            '@id': `${SITE_URL}/#website`,
            name: 'Silvus',
            url: SITE_URL,
            inLanguage: 'fr-FR',
            author: { '@id': `${SITE_URL}/#hugo-combe` },
          },
        ]}
      />
      <section className="grid gap-5 rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-sm sm:p-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-500">
          Hugo Combe · Développement web et régie live
        </p>
        <h1 className="max-w-4xl text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
          Je rends le live fiable, lisible et exploitable.
        </h1>
        <p className="max-w-3xl text-slate-600">
          Je prépare et opère des régies OBS et vMix, développe des outils sur mesure et accompagne les équipes
          de production pendant le direct.
        </p>

        <div className="flex flex-wrap gap-3 text-sm">
          <Link className="dark-action rounded-full bg-slate-900 px-4 py-2 text-slate-50 hover:bg-slate-700" href="/portfolio">
            Voir le portfolio
          </Link>
          <Link className="rounded-full border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100" href="/services">
            Découvrir mes services
          </Link>
          <Link className="rounded-full border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100" href="/contact">
            Me contacter
          </Link>
        </div>
      </section>

      <section className="mt-6 grid items-center gap-5 rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-sm sm:grid-cols-2 sm:p-6">
        <div className="grid gap-3">
          <h2 className="text-2xl font-semibold text-slate-900">De la préparation au direct</h2>
          <p className="text-slate-600">
            En régie, je prépare les setups et les solutions de secours, supervise les flux et coordonne les interventions
            techniques pour que les équipes et les talents puissent se concentrer sur le contenu.
          </p>
        </div>
        <figure className="aspect-video overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
          <img
            {...responsiveImageProps(heroImageUrl, '(max-width: 640px) 100vw, 40vw')}
            alt="Hugo Combe en régie pendant une production live"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </figure>
      </section>
    </PageShell>
  )
}
