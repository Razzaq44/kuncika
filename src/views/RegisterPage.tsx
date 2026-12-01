'use client'

import { useState } from 'react'
import { useNavigate } from '~nav'
import { ApiError, asApiError, describeField } from '../api/errors'
import { useAuth } from '../auth/AuthContext'
import { Alert } from '../components/Alert'
import { AuthLayout } from '../components/AuthLayout'
import { Button } from '../components/Button'
import { TextField } from '../components/TextField'
import { useLocale, useT } from '../i18n/I18nContext'
import type { Locale } from '../i18n/locale'
import { Rich } from '../i18n/Rich'
import { useErrorText } from '../i18n/useErrorText'
import { useForm } from '../lib/useForm'
import { useTitle } from '../lib/useTitle'
import { emailProblem, newPasswordProblem, requiredText } from '../lib/validation'

export function RegisterPage() {
  const t = useT()
  const locale = useLocale()
  const errorText = useErrorText()
  useTitle(t('auth.registerTitle'))
  const { register } = useAuth()
  const navigate = useNavigate()
  const [failure, setFailure] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const form = useForm({ full_name: '', email: '', phone: '', password: '' }, (values) => ({
    full_name: requiredText(values.full_name, t('check.nameMissing')),
    email: emailProblem(values.email, locale),
    password: newPasswordProblem(values.password, locale),
  }))

  const submit = form.submit(async (values) => {
    setBusy(true)
    setFailure(null)
    try {
      await register({ full_name: values.full_name.trim(), email: values.email.trim(), password: values.password, phone: values.phone.trim() || undefined })
      navigate('/account?welcome=1', { replace: true })
    } catch (error) {
      const problem = asApiError(error)
      if (problem.code === 'email_taken') form.setServerErrors({ email: t('auth.emailTaken') })
      else if (Object.keys(problem.fields).length > 0) form.setServerErrors(serverFields(problem, locale))
      else setFailure(errorText(problem))
    } finally {
      setBusy(false)
    }
  })

  return (
    <AuthLayout>
      <header className="auth-head">
        <h1>{t('auth.registerTitle')}</h1>
        <p className="muted">{t('auth.registerNote')}</p>
      </header>
      {failure && <Alert kind="error">{failure}</Alert>}
      <form className="form-grid" onSubmit={submit} noValidate>
        <TextField label={t('account.fullName')} autoComplete="name" {...form.bind('full_name')} />
        <TextField label={t('auth.email')} type="email" autoComplete="email" inputMode="email" {...form.bind('email')} />
        <TextField label={t('account.phone')} type="tel" autoComplete="tel" inputMode="tel" optional {...form.bind('phone')} />
        <TextField label={t('auth.password')} type="password" reveal autoComplete="new-password" hint={t('account.passwordHint')} {...form.bind('password')} />
        <Button type="submit" className="btn btn-primary" busy={busy}>{t('auth.createButton')}</Button>
      </form>
      <p className="auth-foot">
        <Rich text={t('auth.haveAccount')} />
      </p>
    </AuthLayout>
  )
}

function serverFields(problem: ApiError, locale: Locale): Partial<Record<'full_name' | 'email' | 'phone' | 'password', string>> {
  const result: Partial<Record<'full_name' | 'email' | 'phone' | 'password', string>> = {}
  for (const name of ['full_name', 'email', 'phone', 'password'] as const) {
    if (problem.fields[name]) result[name] = describeField(problem.fields[name], locale)
  }
  return result
}
