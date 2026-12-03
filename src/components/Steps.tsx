import { useT } from '../i18n/I18nContext'
import type { MessageKey } from '../i18n/messages.en'

const labels = ['steps.choose', 'steps.pay', 'steps.done'] as const

export function Steps({ current, steps = labels, name = 'steps.label' }: { current: number; steps?: readonly MessageKey[]; name?: MessageKey }) {
  const t = useT()
  return (
    <ol className="steps" aria-label={t(name)}>
      {steps.map((label, index) => {
        const number = index + 1
        const state = number < current ? 'done' : number === current ? 'current' : 'todo'
        return (
          <li key={label} className="step" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="step-mark" aria-hidden="true">
              {state === 'done' ? '✓' : number}
            </span>
            <span className="step-label">
              {t(label)}
              {state === 'done' && <span className="visually-hidden"> {t('common.done')}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
