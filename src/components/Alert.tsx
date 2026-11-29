import type { ReactNode } from 'react'
import { useT } from '../i18n/I18nContext'

type Kind = 'error' | 'success' | 'warning'

export function Alert({ kind, title, children }: { kind: Kind; title?: string; children: ReactNode }) {
  const t = useT()
  return (
    <div className={`alert alert-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <strong>{title ?? t(`alert.${kind}`)}</strong>
      <div>{children}</div>
    </div>
  )
}
