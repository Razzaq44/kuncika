import { Link } from '~nav'
import type { Schemas } from '../api/queries'
import { useT } from '../i18n/I18nContext'

export type Banner = Schemas['Banner']

export function PromoBanner({ banner }: { banner: Banner }) {
  const t = useT()
  const label = banner.link_label || t('common.seeDetails')
  return (
    <section className="promo" aria-labelledby="promo-title">
      <div className="stack-small">
        <h2 id="promo-title">{banner.title}</h2>
        {banner.text && <p>{banner.text}</p>}
      </div>
      {banner.link &&
        (banner.link.startsWith('/') ? (
          <Link className="btn" to={banner.link}>
            {label}
          </Link>
        ) : (
          <a className="btn" href={banner.link} rel="noopener noreferrer">
            {label}
          </a>
        ))}
    </section>
  )
}
