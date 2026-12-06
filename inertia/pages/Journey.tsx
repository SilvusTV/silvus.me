import { PageShell } from '../components/PageShell'
import { SeoHead } from '../components/SeoHead'
import { SITE_URL, breadcrumbJsonLd, personJsonLd } from '../lib/seo'

type JourneyData = {
  educationSummary: { school: string; currentLevel: string; specialization: string; yearsCompleted: number }
  education: Array<{ period: string; school: string; program: string; level: string; details: string }>
  work: Array<{ period: string; company: string; companyUrl?: string; role: string; summary: string }>
  freelance: { period: string; title: string; summary: string }
}

export default function Journey({ data }: { data: JourneyData }) {
  return (
    <PageShell>
      <SeoHead
        title="Parcours de Hugo Combe - Développeur & broadcast"
        description="Formation, expériences et missions de Hugo Combe entre architecture logicielle, production live et opérations broadcast."
        path="/parcours"
        type="profile"
        jsonLd={[
          personJsonLd,
          breadcrumbJsonLd([{ name: 'Accueil', path: '/' }, { name: 'Parcours', path: '/parcours' }]),
          {
            '@type': 'ProfilePage',
            '@id': `${SITE_URL}/parcours#profile`,
            name: 'Parcours de Hugo Combe',
            url: `${SITE_URL}/parcours`,
            inLanguage: 'fr-FR',
            mainEntity: { '@id': `${SITE_URL}/#hugo-combe` },
          },
        ]}
      />
      <h1 className="mb-3 text-3xl font-semibold text-slate-900">Parcours</h1>
      <section className="grid gap-6">
          <p className="max-w-3xl rounded-2xl border border-slate-200/80 bg-white/90 p-5 text-slate-600 shadow-sm">
            Je suis en {data.educationSummary.currentLevel} en {data.educationSummary.specialization} à l’{data.educationSummary.school}.
          </p>

          <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold text-slate-900">Formation</h2>
            <ul className="divide-y divide-slate-200 [&>li]:py-3 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0" role="list">
              {data.education.map((item) => (
                <li key={`${item.school}-${item.level}`} className="text-slate-600">
                  <p className="font-medium text-slate-900">
                    {item.program} ({item.level})
                  </p>
                  <p>{item.school} · {item.period}</p>
                  <p className="text-sm text-slate-500">{item.details}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold text-slate-900">Expérience professionnelle</h2>
            <ul className="divide-y divide-slate-200 [&>li]:py-3 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0" role="list">
              {data.work.map((item) => (
                <li key={item.company} className="text-slate-600">
                  <p className="font-medium text-slate-900">
                    {item.companyUrl ? (
                      <a href={item.companyUrl} target="_blank" rel="noreferrer" className="underline">
                        {item.company}
                      </a>
                    ) : (
                      item.company
                    )}{' '}
                    · {item.role}
                  </p>
                  <p className="text-sm text-slate-500">{item.period}</p>
                  <p>{item.summary}</p>
                </li>
              ))}
            </ul>
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
              <p className="font-medium text-slate-900">
                {data.freelance.title} · {data.freelance.period}
              </p>
              <p className="mt-1 text-sm text-slate-600">{data.freelance.summary}</p>
            </div>
          </section>
      </section>
    </PageShell>
  )
}
