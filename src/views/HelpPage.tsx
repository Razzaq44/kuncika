'use client'

import { useT } from '../i18n/I18nContext'
import { Rich } from '../i18n/Rich'
import { useTitle } from '../lib/useTitle'

const groups = [
  { title: 'help.g1', questions: [1, 2, 3, 4] },
  { title: 'help.g2', questions: [5, 6, 7] },
  { title: 'help.g3', questions: [8, 9] },
  { title: 'help.g4', questions: [10, 11, 12] },
] as const

const sources = [
  { href: 'https://www.carmudi.co.id/journal/jenis-jasa-penyewaan/', label: 'help.s1' },
  { href: 'https://www.trac.astra.co.id/blog/en-tips/essential-documents-for-renting-a-car-from-trac/664', label: 'help.s2' },
  { href: 'https://www.grab.com/id/driver/drive/rentals/', label: 'help.s3' },
  { href: 'https://www.tiket.com/en-id/sewa-mobil', label: 'help.s4' },
] as const

export function HelpPage() {
  const t = useT()
  useTitle(t('help.title'))
  return (
    <div className="stack-large">
      <div className="stack-small">
        <h1>{t('help.title')}</h1>
        <p className="measure muted">{t('help.intro')}</p>
      </div>
      {groups.map((group, index) => (
        <section key={group.title} className="stack-small" aria-labelledby={`help-group-${index}`}>
          <h2 id={`help-group-${index}`}>{t(group.title)}</h2>
          <div className="faq">
            {group.questions.map((number) => (
              <details key={number}>
                <summary>{t(`help.q${number}`)}</summary>
                <p className="measure">
                  <Rich text={t(`help.a${number}`)} />
                </p>
              </details>
            ))}
          </div>
        </section>
      ))}
      <section className="stack-small" aria-labelledby="help-sources">
        <h2 id="help-sources">{t('help.sources')}</h2>
        <ul>
          {sources.map((source) => (
            <li key={source.href}>
              <a href={source.href}>{t(source.label)}</a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
