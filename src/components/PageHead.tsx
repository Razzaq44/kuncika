import { Link } from '~nav'
import { useT } from '../i18n/I18nContext'
import { Steps } from './Steps'

type Props = { to: string; label: string; backLabel: string; step?: number }

export function PageHead({ to, label, backLabel, step }: Props) {
  const t = useT()
  return (
    <div className="page-head">
      <nav className="crumbs" aria-label={t('car.breadcrumb')}>
        <Link className="back-link" to={to} aria-label={backLabel}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="m15 6-6 6 6 6" />
          </svg>
          {label}
        </Link>
      </nav>
      {step !== undefined && <Steps current={step} />}
    </div>
  )
}
