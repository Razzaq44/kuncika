'use client'

import { useId, type HTMLInputTypeAttribute, type KeyboardEvent } from 'react'
import { useT } from '../i18n/I18nContext'

type Props = {
  label: string
  name: string
  value: string
  error?: string
  hint?: string
  optional?: boolean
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

export function TextField({ label, name, value, error, hint, optional, type = 'text', autoComplete, inputMode, min, max, onChange, onBlur, onClick, onKeyDown }: Props) {
  const id = useId()
  const t = useT()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const described = [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {optional && <span className="muted"> {t('common.optional')}</span>}
      </label>
      <div className={type === 'date' ? 'date-wrap' : undefined}>
        <input
          id={id}
          name={name}
          className="input"
          type={type}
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
