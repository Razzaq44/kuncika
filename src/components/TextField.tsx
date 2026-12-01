'use client'

import { useId, useState, type HTMLInputTypeAttribute, type KeyboardEvent, type ReactNode } from 'react'
import { useT } from '../i18n/I18nContext'

type Props = {
  label: string
  name: string
  value: string
  error?: string
  hint?: string
  optional?: boolean
  reveal?: boolean
  labelAction?: ReactNode
  type?: HTMLInputTypeAttribute
  autoComplete?: string
  inputMode?: 'numeric' | 'text' | 'tel' | 'email'
  min?: string
  max?: string
  onChange: (value: string) => void
  onBlur: () => void
  onClick?: () => void
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void
}

export function TextField({ label, name, value, error, hint, optional, reveal, labelAction, type = 'text', autoComplete, inputMode, min, max, onChange, onBlur, onClick, onKeyDown }: Props) {
  const id = useId()
  const t = useT()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const [shown, setShown] = useState(false)
  const revealable = reveal && type === 'password'
  const described = [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined
  return (
    <div className="field">
      <div className={labelAction ? 'label-row' : undefined}>
        <label htmlFor={id}>
          {label}
          {optional && <span className="muted"> {t('common.optional')}</span>}
        </label>
        {labelAction}
      </div>
      <div className={type === 'date' ? 'date-wrap' : revealable ? 'reveal-wrap' : undefined}>
        <input
          id={id}
          name={name}
          className="input"
          type={revealable && shown ? 'text' : type}
          value={value}
          autoComplete={autoComplete}
          inputMode={inputMode}
          min={min}
          max={max}
          aria-invalid={error ? true : undefined}
          aria-describedby={described}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          onClick={onClick}
          onKeyDown={onKeyDown}
        />
        {revealable && (
          <button type="button" className="field-toggle" aria-pressed={shown} aria-label={t(shown ? 'auth.hidePassword' : 'auth.showPassword')} title={t(shown ? 'auth.hidePassword' : 'auth.showPassword')} onClick={() => setShown(!shown)}>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d={shown ? 'M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.1A9.6 9.6 0 0 1 12 5c6 0 9.5 7 9.5 7a15 15 0 0 1-3 3.8M6.2 6.2C3.6 8 2.5 12 2.5 12s3.5 7 9.5 7a9.7 9.7 0 0 0 4.1-.9' : 'M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'} />
            </svg>
          </button>
        )}
        {type === 'date' && (
          <svg className="icon date-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <rect x="3" y="5" width="18" height="16" rx="3" />
            <path d="M8 3v4M16 3v4M3 10h18" />
          </svg>
        )}
      </div>
      {hint && (
        <p id={hintId} className="hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}

type SelectProps = {
  label: string
  name: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
  onBlur?: () => void
}

export function SelectField({ label, name, value, options, onChange, onBlur }: SelectProps) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="select-wrap">
        <select id={id} name={name} className="select" value={value} onChange={(event) => onChange(event.target.value)} onBlur={onBlur}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
