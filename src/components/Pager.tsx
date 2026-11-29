import { useT } from '../i18n/I18nContext'

type Props = { page: number; perPage: number; total: number; onPage: (page: number) => void }

export function Pager({ page, perPage, total, onPage }: Props) {
  const t = useT()
  const pages = Math.max(1, Math.ceil(total / perPage))
  if (pages === 1) return null
  return (
    <nav className="pager" aria-label={t('pager.label')}>
      <button type="button" className="btn" disabled={page <= 1} aria-describedby="pager-status" onClick={() => onPage(page - 1)}>
        {t('pager.previous')}
      </button>
      <span id="pager-status" aria-live="polite">
        {t('pager.status', { page, pages })}
      </span>
      <button type="button" className="btn" disabled={page >= pages} aria-describedby="pager-status" onClick={() => onPage(page + 1)}>
        {t('pager.next')}
      </button>
    </nav>
  )
}
