import { Link } from '@inertiajs/react'
import { PageShell } from '../components/PageShell'
import { SeoHead } from '../components/SeoHead'

export default function NotFound({
  requestedPath = '/404',
  temporary = false,
}: {
  requestedPath?: string
  temporary?: boolean
}) {
  return (
    <PageShell>
      <SeoHead
        title={temporary ? 'Page temporairement indisponible' : 'Page introuvable'}
        description={temporary ? 'Cette page est temporairement indisponible.' : 'La page demandée est introuvable.'}
        path={requestedPath}
        noIndex
      />
      <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="font-mono text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">{temporary ? '503' : '404'}</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950">
          {temporary ? 'Cette page est temporairement indisponible.' : 'Cette page n’existe pas.'}
        </h1>
        <p className="mt-4 text-slate-600">
          {temporary
            ? 'Le contenu ne peut pas être chargé pour le moment. Vous pouvez revenir à l’accueil et réessayer plus tard.'
            : 'L’adresse a peut-être changé. Retrouvez les projets et articles depuis les pages principales.'}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="dark-action rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white">Retour à l’accueil</Link>
          <Link href="/portfolio" className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700">Voir le portfolio</Link>
          <Link href="/blog" className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700">Lire le blog</Link>
        </div>
      </section>
    </PageShell>
  )
}
