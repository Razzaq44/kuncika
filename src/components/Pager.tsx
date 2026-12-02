import { useEffect, useState } from 'react'
import { useT } from '../i18n/I18nContext'
import { SelectField } from './TextField'

type Props = { page: number; perPage: number; total: number; onPage: (page: number) => void }

export function Pager({ page, perPage, total, onPage }: Props) {
  const t = useT()
  const phone = usePhone()
  const pages = Math.max(1, Math.ceil(total / perPage))
  if (pages === 1) return null
  return (
    <nav className="pager" aria-label={t('pager.label')}>
      <div className="pager-slot pager-prev">
        {page > 1 && (
          <button type="button" className="btn pager-step" aria-label={t('pager.previous')} title={t('pager.previous')} aria-describedby="pager-status" onClick={() => onPage(page - 1)}>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
        )}
      </div>
      <span id="pager-status" className="pager-status" aria-live="polite">
        {t('pager.status', { page, pages })}
      </span>
      <ol className="pager-list">
        {(phone ? pageItemsPhone(page, pages) : pageItems(page, pages)).map((item, index) =>
          item === 'gap' ? (
            <li key={`gap-${index}`} className="pager-gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <button type="button" className="btn pager-page" aria-current={item === page ? 'page' : undefined} aria-label={t('pager.page', { page: item })} onClick={() => onPage(item)}>
                {item}
              </button>
            </li>
          ),
        )}
      </ol>
      <div className="pager-slot pager-next">
        {page < pages && (
          <button type="button" className="btn pager-step" aria-label={t('pager.next')} title={t('pager.next')} aria-describedby="pager-status" onClick={() => onPage(page + 1)}>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        )}
      </div>
    </nav>
  )
}

export function PageSize({ value, sizes, onChange }: { value: number; sizes: number[]; onChange: (size: number) => void }) {
  const t = useT()
  return (
    <div className="page-size">
      <SelectField label={t('pager.size')} name="per_page" value={String(value)} options={sizes.map((size) => ({ value: String(size), label: String(size) }))} onChange={(next) => onChange(Number(next))} />
    </div>
  )
}

export function pageItems(page: number, pages: number): (number | 'gap')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, 'gap', pages]
  if (page >= pages - 3) return [1, 'gap', pages - 4, pages - 3, pages - 2, pages - 1, pages]
  return [1, 'gap', page - 1, page, page + 1, 'gap', pages]
}

export function pageItemsPhone(page: number, pages: number): (number | 'gap')[] {
  if (pages <= 5) return Array.from({ length: pages }, (_, index) => index + 1)
  if (page <= 3) return [1, 2, 3, 'gap', pages]
  if (page >= pages - 2) return [1, 'gap', pages - 2, pages - 1, pages]
  return [1, 'gap', page, 'gap', pages]
}

function usePhone(): boolean {
  const [phone, setPhone] = useState(false)
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(max-width: 479px)')
    const update = () => setPhone(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return phone
}
