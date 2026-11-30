'use client'

import { useState } from 'react'
import { Link } from '~nav'
import { forgotPassword } from '../api/queries'
import { asApiError } from '../api/errors'
import { Alert } from '../components/Alert'
import { AuthLayout } from '../components/AuthLayout'
import { Button } from '../components/Button'
import { TextField } from '../components/TextField'
import { useLocale, useT } from '../i18n/I18nContext'
import { useErrorText } from '../i18n/useErrorText'
import { useForm } from '../lib/useForm'
import { useTitle } from '../lib/useTitle'
import { emailProblem } from '../lib/validation'

export function ForgotPasswordPage() {
  const t = useT()
  const locale = useLocale()
  const errorText = useErrorText()
  useTitle(t('auth.forgotTitle'))
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const form = useForm({ email: '' }, (values) => ({ email: emailProblem(values.email, locale) }))

  const submit = form.submit(async (values) => {
    setBusy(true)
    setFailure(null)
    try {
      await forgotPassword(values.email.trim())
      setSentTo(values.email.trim())
    } catch (error) {
      setFailure(errorText(asApiError(error)))
    } finally {
      setBusy(false)
    }
  })

  return (
    <AuthLayout>
      <h1>{t('auth.forgotTitle')}</h1>
      {sentTo ? (
        <Alert kind="success">
          {t('auth.forgotSent', { email: sentTo })}
        </Alert>
      ) : (
        <>
          {failure && <Alert kind="error">{failure}</Alert>}
          <form className="form-grid" onSubmit={submit} noValidate>
            <p className="muted">{t('auth.forgotNote')}</p>
            <TextField label={t('auth.email')} type="email" autoComplete="email" inputMode="email" {...form.bind('email')} />
            <Button type="submit" className="btn btn-primary" busy={busy}>{t('auth.forgotSend')}</Button>
          </form>
        </>
      )}
      <p className="auth-foot">
        <Link to="/login">{t('auth.backToSignIn')}</Link>
      </p>
    </AuthLayout>
  )
}
