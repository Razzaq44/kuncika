'use client'

import { useEffect, useRef, useState } from 'react'
import { listCars, type CarQuery } from '../api/queries'
import { useT } from '../i18n/I18nContext'
import { transmissions } from '../lib/catalog'
import { transmissionLabel } from '../lib/labels'
import { SelectField, TextField } from './TextField'

export type SheetValues = { transmission: string; seats_min: string; price_min: string; price_max: string; sort: string }

type Props = { open: boolean; values: SheetValues; base: CarQuery; onApply: (values: SheetValues) => void; onClose: () => void }

const emptyValues: SheetValues = { transmission: '', seats_min: '', price_min: '', price_max: '', sort: 'newest' }
const countDelay = 300

function positive(value: string): number | undefined {
  const number = Number(value)
  return Number.isInteger(number) && number > 0 ? number : undefined
}

export function FilterSheet({ open, values, base, onApply, onClose }: Props) {
  const t = useT()
  const ref = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState(values)
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      setDraft(values)
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (!open) return
    setCount(null)
    const controller = new AbortController()
    const timer = setTimeout(() => {
      const query: CarQuery = {
        ...base,
        ...(draft.transmission ? { transmission: draft.transmission as CarQuery['transmission'] } : {}),
        ...(positive(draft.seats_min) ? { seats_min: positive(draft.seats_min) } : {}),
        ...(positive(draft.price_min) ? { price_min: positive(draft.price_min) } : {}),
        ...(positive(draft.price_max) ? { price_max: positive(draft.price_max) } : {}),
        page: 1,
        per_page: 1,
      }
      listCars(query, controller.signal).then(
        (result) => setCount(result.meta.total),
        () => undefined,
      )
    }, countDelay)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [open, draft, base])

  const set = (name: keyof SheetValues) => (value: string) => setDraft((current) => ({ ...current, [name]: value }))
  const none = count === 0

  return (
    <dialog
      ref={ref}
      className="filter-sheet"
      aria-labelledby="filter-sheet-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {open && (
        <form
          className="filter-sheet-form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            if (!none) onApply(draft)
          }}
        >
          <div className="filter-sheet-head">
            <h2 id="filter-sheet-title">{t('catalog.filters')}</h2>
            <button type="button" className="btn btn-plain" aria-label={t('catalog.sheetClose')} onClick={onClose}>
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="filter-sheet-body">
            <SelectField
              label={t('catalog.transmission')}
              name="transmission"
              value={draft.transmission}
              options={[{ value: '', label: t('catalog.anyTransmission') }, ...transmissions.map((value) => ({ value, label: t(`transmission.${value as keyof typeof transmissionLabel}`) }))]}
              onChange={set('transmission')}
            />
            <TextField label={t('catalog.seatsMin')} name="seats_min" type="number" inputMode="numeric" min="1" value={draft.seats_min} onChange={set('seats_min')} onBlur={() => undefined} />
            <div className="field-pair">
              <TextField label={t('catalog.priceMin')} name="price_min" type="number" inputMode="numeric" min="1" value={draft.price_min} onChange={set('price_min')} onBlur={() => undefined} />
              <TextField label={t('catalog.priceMax')} name="price_max" type="number" inputMode="numeric" min="1" value={draft.price_max} onChange={set('price_max')} onBlur={() => undefined} />
            </div>
            <SelectField
              label={t('catalog.orderBy')}
              name="sort"
              value={draft.sort}
              options={[
                { value: 'newest', label: t('catalog.orderNewest') },
                { value: 'price_asc', label: t('catalog.orderPriceAsc') },
                { value: 'price_desc', label: t('catalog.orderPriceDesc') },
              ]}
              onChange={set('sort')}
            />
          </div>
          <div className="filter-sheet-foot">
            <button type="button" className="btn btn-plain" onClick={() => setDraft(emptyValues)}>
              {t('catalog.clear')}
            </button>
            <button type="submit" className="btn btn-primary" disabled={none}>
              {none ? t('catalog.noCars') : count === null ? t('catalog.showCarsUnknown') : t('catalog.showCars', { count })}
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
}
