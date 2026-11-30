'use client'

import { useEffect, useState } from 'react'
import { Link } from '~nav'
import type { Schemas } from '../api/queries'
import { useT } from '../i18n/I18nContext'

export type Banner = Schemas['StorefrontBanner']

const slideMs = 6000

function Photo({ url }: { url: string }) {
  return (
    <span className="promo-photo" aria-hidden="true">
      <img src={url} alt="" width="1600" height="500" decoding="async" />
    </span>
  )
}

function Content({ banner, titleId }: { banner: Banner; titleId: string }) {
  const t = useT()
  const label = banner.link_label || t('common.seeDetails')
  return (
    <>
      <div className="stack-small">
        <h2 id={titleId}>{banner.title}</h2>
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
    </>
  )
}

export function PromoBanner({ banner }: { banner: Banner }) {
  return (
    <section className="promo" data-image={banner.image_url ? 'yes' : undefined} aria-labelledby="promo-title">
      {banner.image_url && <Photo url={banner.image_url} />}
      <Content banner={banner} titleId="promo-title" />
    </section>
  )
}

function usePrefersReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)'
  const [reduced, setReduced] = useState(() => typeof matchMedia === 'function' && matchMedia(query).matches)
  useEffect(() => {
    if (typeof matchMedia !== 'function') return
    const media = matchMedia(query)
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

export function PromoBanners({ banners }: { banners: Banner[] }) {
  const t = useT()
  const [index, setIndex] = useState(0)
  const [stopped, setStopped] = useState(false)
  const [held, setHeld] = useState(false)
  const reduced = usePrefersReducedMotion()
  const count = banners.length
  const current = Math.min(index, Math.max(count - 1, 0))

  useEffect(() => {
    if (count < 2 || stopped || held || reduced) return
    const timer = setInterval(() => setIndex((value) => (value + 1) % count), slideMs)
    return () => clearInterval(timer)
  }, [count, stopped, held, reduced])

  if (count === 0) return null
  if (count === 1) return <PromoBanner banner={banners[0]} />

  const go = (next: number) => {
    setStopped(true)
    setIndex(next)
  }
  const running = !stopped && !held && !reduced
  return (
    <section
      className="promo promo-carousel"
      data-image={banners.some((banner) => banner.image_url) ? 'yes' : undefined}
      aria-roledescription="carousel"
      aria-label={t('promo.carousel')}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="promo-slides" aria-live={running ? 'off' : 'polite'}>
        {banners.map((banner, position) => (
          <div
            key={banner.id}
            className="promo-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={t('promo.slide', { n: position + 1, total: count })}
            aria-hidden={position === current ? undefined : true}
            inert={position === current ? undefined : true}
            data-current={position === current ? 'true' : 'false'}
          >
            {banner.image_url && <Photo url={banner.image_url} />}
            <Content banner={banner} titleId={`promo-title-${position}`} />
          </div>
        ))}
      </div>
      <div className="promo-controls">
        <div className="promo-dots">
          {banners.map((banner, position) => (
            <button key={banner.id} type="button" className="promo-dot" aria-label={t('promo.slide', { n: position + 1, total: count })} aria-current={position === current ? 'true' : undefined} onClick={() => go(position)} />
          ))}
        </div>
      </div>
    </section>
  )
}
