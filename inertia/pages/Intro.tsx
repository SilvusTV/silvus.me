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
      <section className="grid gap-6 rounded-3xl border border-slate-200/80 bg-white/90 p-8 shadow-sm">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-500">
          Développeur · Auditeur live · Opérateur vMix/OBS
        </p>
        <p className="text-sm text-slate-600">
          Hugo Combe · 23 ans
        </p>
        <h1 className="max-w-4xl text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
          Je rends le live fiable, lisible et exploitable.
        </h1>
        <p className="max-w-3xl text-slate-600">
          J’interviens entre technique et opérationnel : setup stream, outillage sur mesure, support en conditions
          réelles et gestion des incidents sans casser le rythme du live.
        </p>

        <div className="grid gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="font-mono text-xs uppercase tracking-wide text-slate-500">Focus #1</p>
            <p className="mt-1 text-slate-700">Diffusion live et fiabilisation des setups en événement.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="font-mono text-xs uppercase tracking-wide text-slate-500">Focus #2</p>
            <p className="mt-1 text-slate-700">Développement d’outils internes pour les équipes de production.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="font-mono text-xs uppercase tracking-wide text-slate-500">Focus #3</p>
            <p className="mt-1 text-slate-700">Accompagnement streamers et structures en freelance.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 text-sm">
          <Link className="dark-action rounded-full bg-slate-900 px-4 py-2 text-slate-50" href="/services">
            Découvrir mes services
          </Link>
          <Link className="dark-action rounded-full bg-slate-900 px-4 py-2 text-slate-50" href="/portfolio">
            Voir le portfolio
          </Link>
          <Link className="rounded-full border border-slate-300 px-4 py-2 text-slate-700" href="/parcours">
            Lire mon parcours
          </Link>
          <Link className="rounded-full border border-slate-300 px-4 py-2 text-slate-700" href="/contact">
            Me contacter
          </Link>
        </div>
      </section>

      <section className="mt-6 grid gap-4 rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-sm sm:grid-cols-[1.35fr_1fr]">
        <div className="grid gap-3">
          <h2 className="text-2xl font-semibold text-slate-900">Terrain : régie, production, exécution</h2>
          <p className="text-slate-600">
            Cette image représente ma façon de travailler : opérationnel, réactivité et exigence technique pour garder
            un live propre du début à la fin.
          </p>
          <p className="text-sm text-slate-500">
            J’interviens sur le setup, la supervision, le cadrage et la coordination technique pour que les equipes et
            les talents restent focuses sur le contenu.
          </p>
        </div>
        <figure className="overflow-hidden rounded-2xl border border-slate-200">
          <img
            {...responsiveImageProps(heroImageUrl, '(max-width: 640px) 100vw, 40vw')}
            alt="Hugo Combe en régie pendant une production live"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </figure>
      </section>
      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm">
          <h3 className="text-lg font-medium text-slate-900">Ce que je livre</h3>
          <p className="mt-2 text-sm text-slate-600">
            Des environnements stream stables, des outils orientés usage réel et un support technique qui tient quand
            la pression monte.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm">
          <h3 className="text-lg font-medium text-slate-900">Résultat attendu</h3>
          <p className="mt-2 text-sm text-slate-600">
            Moins d’imprévus, une meilleure coordination et une diffusion propre du top départ au clap de fin.
          </p>
        </article>
      </section>
    </PageShell>
  )
}
