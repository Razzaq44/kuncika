'use client'

import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from '~nav'
import { asApiError } from '../api/errors'
import { verifyEmail } from '../api/queries'
import { useAuth } from '../auth/AuthContext'
import { Alert } from '../components/Alert'
import { AuthLayout } from '../components/AuthLayout'
import { LoadingState } from '../components/States'
import { useT } from '../i18n/I18nContext'
import { useErrorText } from '../i18n/useErrorText'
import { useTitle } from '../lib/useTitle'

type Outcome = { status: 'verifying' } | { status: 'done' } | { status: 'failed'; message: string }

export function VerifyEmailPage() {
  const t = useT()
  const errorText = useErrorText()
  useTitle(t('auth.verifyTitle'))
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const { user, reloadUser } = useAuth()
  const [outcome, setOutcome] = useState<Outcome>(token ? { status: 'verifying' } : { status: 'failed', message: t('auth.verifyIncomplete') })
  const started = useRef(false)

  useEffect(() => {
    if (!token || started.current) return
    started.current = true
    verifyEmail(token).then(
      async () => {
        if (user) await reloadUser().catch(() => undefined)
        setOutcome({ status: 'done' })
      },
      (error: unknown) => setOutcome({ status: 'failed', message: errorText(asApiError(error)) }),
    )
    // The link works once, so it must run once even if the page renders again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  return (
    <AuthLayout>
      <h1>{t('auth.verifyTitle')}</h1>
      {outcome.status === 'verifying' && <LoadingState label={t('auth.verifyChecking')} />}
      {outcome.status === 'done' && (
        <>
          <Alert kind="success">{t('auth.verifyDone')}</Alert>
          <p>
            <Link className="btn btn-primary" to="/">
              {t('common.findCar')}
            </Link>
          </p>
        </>
      )}
      {outcome.status === 'failed' && (
        <>
          <Alert kind="error">{outcome.message}</Alert>
          <p>{user ? <Link to="/account">{t('auth.verifyAccount')}</Link> : <Link to="/login?next=/account">{t('auth.verifySignIn')}</Link>}</p>
        </>
      )}
    </AuthLayout>
  )
}
