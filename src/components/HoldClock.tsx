'use client'

import { useEffect, useRef, useState } from 'react'
import { Rich } from '../i18n/Rich'
import { useT } from '../i18n/I18nContext'
import { formatClock } from '../lib/dates'

function remaining(until: string, now: number): number {
  return Math.max(0, Math.floor((new Date(until).getTime() - now) / 1000))
}

export function formatCountdown(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}

export function HoldClock({ until, onExpire }: { until: string; onExpire: () => void }) {
  const [now, setNow] = useState(() => Date.now())
  const fired = useRef(false)
  const left = remaining(until, now)
  const t = useT()

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (left === 0 && !fired.current) {
      fired.current = true
      onExpire()
    }
  }, [left, onExpire])

  return (
    <p className="hold-clock">
      <Rich text={t('hold.until', { time: formatClock(until) })} />
      {left > 0 && (
        <>
          {' '}
          · <span role="timer">{t('hold.left', { countdown: formatCountdown(left) })}</span>
        </>
      )}
    </p>
  )
}
