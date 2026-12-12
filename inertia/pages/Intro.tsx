import { Link } from '@inertiajs/react'
import { ArrowRight } from 'lucide-react'
import { PageShell } from '../components/PageShell'
import { SeoHead } from '../components/SeoHead'
import { SITE_URL, personJsonLd } from '../lib/seo'

const title = 'Hugo Combe – Développeur web freelance et régisseur live'
const description =
  'Hugo Combe, freelance à Aix-en-Provence. Je développe des applications web, API et outils métier, et j’assure la régie OBS/vMix et la direction technique de directs.'
const contactUrl = '/contact?source=accueil'

const sectionHeading = 'text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl'
const textLink = 'font-semibold text-slate-900 underline decoration-slate-400 underline-offset-4 hover:decoration-slate-900'
const cardClass = 'flex flex-col rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm sm:p-6'

export default function Intro() {
  return (
    <PageShell>
      <SeoHead
        title={title}
        description={description}
        path="/"
        jsonLd={[
          personJsonLd,
          {
            '@type': 'WebSite',
            '@id': `${SITE_URL}/#website`,
            name: 'Silvus',
            url: `${SITE_URL}/`,
            inLanguage: 'fr-FR',
            author: { '@id': personJsonLd['@id'] },
          },
          {
            '@type': 'WebPage',
            '@id': `${SITE_URL}/#webpage`,
            url: `${SITE_URL}/`,
            name: title,
            description,
            inLanguage: 'fr-FR',
            isPartOf: { '@id': `${SITE_URL}/#website` },
            about: { '@id': personJsonLd['@id'] },
          },
        ]}
      />

      <section aria-labelledby="home-title" className="grid items-center gap-6 rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-sm sm:p-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-8">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-cyan-800">
            Hugo Combe / Silvus · Aix-en-Provence
          </p>
          <h1 id="home-title" className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-[2.75rem]">
            Développeur web freelance et régisseur live
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-700">
            Je développe des applications web et des outils métier sur mesure. Je prépare aussi des régies
            et j’assure la direction technique de productions en direct pour les entreprises, les équipes de
            production et les créateurs.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
            <Link className="dark-action inline-flex min-h-11 items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 hover:bg-slate-700" href={contactUrl}>
              Parler de votre projet <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <a className="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-5 py-2.5 text-slate-900 hover:bg-slate-100" href="#home-projects">
              Voir mes projets
            </a>
          </div>
        </div>
        <img
          src="/images/hugo-combe-regie.webp"
          alt="Hugo Combe sur un plateau de production en direct"
          width={1200}
          height={600}
          fetchPriority="high"
          decoding="async"
          className="aspect-video h-auto w-full rounded-2xl object-cover lg:aspect-[4/3]"
        />
      </section>

      <section aria-labelledby="home-services" className="mt-8 sm:mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2">
          <h2 id="home-services" className={sectionHeading}>Prestations freelance</h2>
          <Link className={textLink} href="/services">Toutes les prestations</Link>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <article className={cardClass}>
            <h3 className="text-xl font-semibold text-slate-950">Développement web full stack</h3>
            <p className="mt-2 leading-7 text-slate-700">
              Je développe des applications web, des logiciels métier et des API. J’interviens aussi sur
              des produits existants pour ajouter une fonctionnalité, intégrer un service ou automatiser une tâche.
            </p>
            <Link className={`mt-auto pt-4 ${textLink}`} href="/services/developpement-web-freelance">
              Découvrir mes prestations web
            </Link>
          </article>
          <article className={cardClass}>
            <h3 className="text-xl font-semibold text-slate-950">Régie live et production audiovisuelle</h3>
            <p className="mt-2 leading-7 text-slate-700">
              Je prépare et opère des régies OBS Studio ou vMix pour des émissions, des événements et des compétitions esport.
              Je cadre les flux, prépare les répétitions et accompagne les équipes pendant le direct.
            </p>
            <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-4">
              <li><Link className={textLink} href="/services/regie-obs-vmix-freelance">Régie OBS et vMix</Link></li>
              <li><Link className={textLink} href="/services/direction-technique-production-live">Direction technique</Link></li>
            </ul>
          </article>
        </div>
      </section>

      <section aria-labelledby="home-projects" className="mt-10 sm:mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2">
          <h2 id="home-projects" className={`scroll-mt-6 ${sectionHeading}`}>Quelques projets</h2>
          <Link className={textLink} href="/portfolio">Voir le portfolio</Link>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <article className={cardClass}>
            <h3 className="text-xl font-semibold text-slate-950">Applications web</h3>
            <ul className="mt-3 divide-y divide-slate-200">
              <li className="pb-3">
                <h4><a className={textLink} href="https://nidilo.fr/">Nidilo</a></h4>
                <p className="mt-1 text-sm leading-6 text-slate-700">
                  Un cahier de transmission numérique pour les maisons d’assistantes maternelles, avec des espaces distincts pour les équipes et les familles.
                </p>
              </li>
              <li className="pt-3">
                <h4 className="font-semibold text-slate-950">AutoCRM</h4>
                <p className="mt-1 text-sm leading-6 text-slate-700">
                  Un outil de gestion pour indépendants qui réunit les clients, les devis, les factures et le suivi du temps.
                </p>
              </li>
            </ul>
          </article>
          <article className={cardClass}>
            <h3 className="text-xl font-semibold text-slate-950">Productions en direct</h3>
            <ul className="mt-3 divide-y divide-slate-200">
              <li className="pb-3">
                <h4><Link className={textLink} href="/portfolio/nuit-de-la-crise-aix-2026">ISFJ World News · Nuit de la Crise 2026</Link></h4>
                <p className="mt-1 text-sm leading-6 text-slate-700">
                  Cinq heures de réalisation en direct à Aix-en-Provence, avec une régie OBS et des bandeaux pilotés depuis le web.
                </p>
              </li>
              <li className="pt-3">
                <h4><Link className={textLink} href="/portfolio/gp-explorer-3">GP Explorer 3</Link></h4>
                <p className="mt-1 text-sm leading-6 text-slate-700">
                  Préparation de la régie des commentateurs internationaux et développement d’outils pour l’équipe de production.
                </p>
              </li>
            </ul>
          </article>
        </div>
      </section>

      <section aria-labelledby="home-about" className="mt-10 rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-sm sm:mt-12 sm:p-8">
        <h2 id="home-about" className={sectionHeading}>Deux métiers qui se rejoignent en régie</h2>
        <p className="mt-3 max-w-3xl leading-7 text-slate-700">
          Quand un direct demande un outil spécifique, je peux aussi le développer et l’intégrer à la régie.
          Sur le Major IV de Call of Duty, j’ai réuni les scores des deux scènes et les audiences Twitch et YouTube
          dans une interface pour l’éditorial et la réalisation.
        </p>
        <Link className={`mt-4 inline-block ${textLink}`} href="/portfolio/call-of-duty-league-major-iv-paris-production-2026">Lire l’étude de cas du Major IV</Link>
      </section>

      <section aria-labelledby="home-contact" className="mt-6 grid items-center gap-5 rounded-3xl bg-slate-900 p-5 text-white sm:p-8 md:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h2 id="home-contact" className="text-2xl font-semibold tracking-tight">Parlons de votre projet web ou audiovisuel</h2>
          <p className="mt-2 max-w-xl leading-7 text-slate-200">
            Indiquez-moi ce que vous souhaitez développer ou diffuser, votre échéance et les outils déjà en place.
            Depuis Aix-en-Provence, j’interviens sur site ou à distance selon la mission.
          </p>
        </div>
        <Link className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-100" href={contactUrl}>
          Présenter votre projet <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </section>
    </PageShell>
  )
}
