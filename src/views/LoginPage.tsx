'use client'

import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from '~nav'
import { asApiError } from '../api/errors'
import { useAuth } from '../auth/AuthContext'
import { Alert } from '../components/Alert'
import { AuthLayout } from '../components/AuthLayout'
import { Button } from '../components/Button'
import { TextField } from '../components/TextField'
import { useLocale, useT } from '../i18n/I18nContext'
import { Rich } from '../i18n/Rich'
import { useErrorText } from '../i18n/useErrorText'
import { loginNotices } from '../lib/notices'
import { useForm } from '../lib/useForm'
import { useTitle } from '../lib/useTitle'
import { emailProblem, requiredText, safeNext } from '../lib/validation'

export function LoginPage() {
  const t = useT()
  const locale = useLocale()
  const errorText = useErrorText()
  useTitle(t('auth.signInTitle'))
  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [failure, setFailure] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const noticeKey = loginNotices.find((key) => key === params.get('notice'))
  const notice = noticeKey ? t(`notice.${noticeKey}`) : undefined

  const form = useForm({ email: '', password: '' }, (values) => ({
    email: emailProblem(values.email, locale),
    password: requiredText(values.password, t('check.passwordEnter')),
  }))

  const submit = form.submit(async (values) => {
    setBusy(true)
    setFailure(null)
    try {
      await login(values.email.trim(), values.password)
      navigate(safeNext(params.get('next')), { replace: true })
    } catch (error) {
      setFailure(errorText(asApiError(error)))
    } finally {
      setBusy(false)
    }
  })

  return (
    <AuthLayout>
      <header className="auth-head">
        <h1>{t('auth.signInTitle')}</h1>
        <p className="muted">{t('auth.signInNote')}</p>
      </header>
      {notice && <Alert kind="success">{notice}</Alert>}
      {failure && <Alert kind="error">{failure}</Alert>}
      <form className="form-grid" onSubmit={submit} noValidate>
        <TextField label={t('auth.email')} type="email" autoComplete="email" inputMode="email" {...form.bind('email')} />
        <TextField
          label={t('auth.password')}
          type="password"
          reveal
          autoComplete="current-password"
          labelAction={
            <Link className="auth-forgot" to="/forgot-password">
              {t('auth.forgot')}
            </Link>
          }
          {...form.bind('password')}
        />
        <Button type="submit" className="btn btn-primary" busy={busy}>{t('auth.signInTitle')}</Button>
      </form>
      <p className="auth-foot">
        <Rich text={t('auth.newHere')} />
      </p>
    </AuthLayout>
  )
}
