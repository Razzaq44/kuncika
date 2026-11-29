'use client'

import { useState } from 'react'
import type { CarDetail } from '../api/queries'
import { useT } from '../i18n/I18nContext'

export function Gallery({ car }: { car: CarDetail }) {
  const t = useT()
  const photos = [...car.photos].sort((a, b) => a.position - b.position)
  const [selected, setSelected] = useState(0)
  const name = `${car.brand} ${car.model}`
  if (photos.length === 0) return <div className="photo-empty gallery-main">{t('common.noPhoto')}</div>
  const current = photos[Math.min(selected, photos.length - 1)]
  return (
    <div className="stack-small">
      <img className="gallery-main" src={current.url} alt={t('photo.main', { name, index: selected + 1, count: photos.length })} width="960" height="720" />
      {photos.length > 1 && (
        <div className="thumbs" role="group" aria-label={t('photo.group')}>
          {photos.map((photo, index) => (
            <button key={photo.url} type="button" className="thumb" aria-pressed={index === selected} aria-label={t('photo.show', { index: index + 1, count: photos.length })} onClick={() => setSelected(index)}>
              <img src={photo.url} alt="" width="44" height="44" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
