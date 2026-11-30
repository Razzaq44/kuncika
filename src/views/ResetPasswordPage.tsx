'use client'

import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from '~nav'
import { asApiError } from '../api/errors'
import { resetPassword } from '../api/queries'
import { Alert } from '../components/Alert'
import { AuthLayout } from '../components/AuthLayout'
import { Button } from '../components/Button'
import { TextField } from '../components/TextField'
import { useLocale, useT } from '../i18n/I18nContext'
import { useErrorText } from '../i18n/useErrorText'
import { useForm } from '../lib/useForm'
import { useTitle } from '../lib/useTitle'
import { newPasswordProblem } from '../lib/validation'

export function ResetPasswordPage() {
  const t = useT()
  const locale = useLocale()
  const errorText = useErrorText()
  useTitle(t('auth.resetTitle'))
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const navigate = useNavigate()
  const [failure, setFailure] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const form = useForm({ new_password: '' }, (values) => ({ new_password: newPasswordProblem(values.new_password, locale) }))

  const submit = form.submit(async (values) => {
    setBusy(true)
    setFailure(null)
    try {
      await resetPassword(token, values.new_password)
      navigate('/login?notice=password-reset', { replace: true })
    } catch (error) {
      setFailure(errorText(asApiError(error)))
    } finally {
      setBusy(false)
    }
  })

  if (!token) {
    return (
      <AuthLayout>
        <h1>{t('auth.resetTitle')}</h1>
        <Alert kind="error">{t('auth.resetIncomplete')}</Alert>
        <p className="auth-foot">
          <Link to="/forgot-password">{t('auth.newLink')}</Link>
        </p>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <h1>{t('auth.resetTitle')}</h1>
      {failure && (
        <Alert kind="error">
          {failure} <Link to="/forgot-password">{t('auth.newLink')}</Link>
        </Alert>
      )}
      <form className="form-grid" onSubmit={submit} noValidate>
        <TextField label={t('account.newPassword')} type="password" autoComplete="new-password" hint={t('account.passwordHint')} {...form.bind('new_password')} />
        <Button type="submit" className="btn btn-primary" busy={busy}>{t('auth.resetSave')}</Button>
      </form>
    </AuthLayout>
  )
}
