'use client'

import { useEffect, useRef, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { enUS, id as idLocale } from 'react-day-picker/locale'
import { useLocale, useT } from '../i18n/I18nContext'
import { addDays, daysBetween, formatDate, formatDays, today } from '../lib/dates'
import { TextField } from './TextField'

type Field = { name: string; value: string; error?: string; onChange: (value: string) => void; onBlur: () => void }
type Blocked = { start_date: string; end_date: string }
type Props = {
  startLabel: string
  endLabel: string
  startField: Field
  endField: Field
  onPick: (start: string, end: string) => void
  blocked?: Blocked[]
  months?: 1 | 2
}

const finePointer = () => typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches
const wideScreen = () => typeof matchMedia !== 'function' || matchMedia('(min-width: 760px)').matches

function toDate(iso: string): Date | undefined {
  if (!iso) return undefined
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function toIso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function DateRangeFields({ startLabel, endLabel, startField, endField, onPick, blocked = [], months = 2 }: Props) {
  const t = useT()
  const locale = useLocale()
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [phase, setPhase] = useState<'start' | 'end'>('start')
  const start = startField.value
  const end = endField.value
  const todayIso = today()

  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      const target = event.target as Node
      if (box.current && !box.current.contains(target) && !(target as Element).closest?.('.date-wrap')) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const show = (field: 'start' | 'end') => {
    if (!finePointer()) return
    setPhase(field === 'end' && start ? 'end' : 'start')
    setOpen(true)
  }

  const firstBlockAfter = (from: string) => blocked.map((range) => range.start_date).filter((date) => date >= from).sort()[0]
  const isDisabled = (date: Date) => {
    const iso = toIso(date)
    if (iso < todayIso) return true
    if (phase === 'end' && start) {
      if (iso <= start) return true
      const wall = firstBlockAfter(start)
      return wall !== undefined && iso > wall
    }
    return blocked.some((range) => iso >= range.start_date && iso < range.end_date)
  }

  const pick = (date: Date) => {
    const iso = toIso(date)
    if (phase === 'end' && start && iso > start) {
      onPick(start, iso)
      setOpen(false)
      return
    }
    onPick(iso, end > iso ? end : '')
    setPhase('end')
  }

  const now = toDate(todayIso) as Date
  const firstMonth = now.getDate() > 24 ? new Date(now.getFullYear(), now.getMonth() + 1, 1) : now
  const from = toDate(start)
  const to = toDate(end)
  const summary = start && end && end > start ? `${formatDate(start, locale)} → ${formatDate(end, locale)} · ${formatDays(daysBetween(start, end), locale)}` : phase === 'end' && start ? t('calendar.pickReturn') : t('calendar.pickPickup')

  return (
    <>
      <TextField label={startLabel} type="date" autoComplete="off" min={todayIso} {...startField} onClick={() => show('start')} onKeyDown={(event) => event.altKey && event.key === 'ArrowDown' && show('start')} />
      <TextField label={endLabel} type="date" autoComplete="off" min={start ? addDays(start, 1) : todayIso} {...endField} onClick={() => show('end')} onKeyDown={(event) => event.altKey && event.key === 'ArrowDown' && show('end')} />
      {open && (
        <div ref={box} className="datepop" role="dialog" aria-label={t('calendar.label')}>
          <DayPicker
            mode="range"
            locale={locale === 'id' ? idLocale : enUS}
            weekStartsOn={1}
            numberOfMonths={months === 2 && wideScreen() ? 2 : 1}
            defaultMonth={from ?? firstMonth}
            today={toDate(todayIso)}
            selected={from ? { from, to } : undefined}
            disabled={isDisabled}
            onDayClick={pick}
            fixedWeeks
          />
          <p className="datepop-foot" role="status">
            {summary}
          </p>
        </div>
      )}
    </>
  )
}
