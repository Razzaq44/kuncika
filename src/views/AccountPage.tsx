'use client'

import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from '~nav'
import { asApiError, describeField } from '../api/errors'
import { changePassword, resendVerification, updateMe } from '../api/queries'
import { setUser } from '../api/session'
import { useAuth } from '../auth/AuthContext'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { TextField } from '../components/TextField'
import { useLocale, useT } from '../i18n/I18nContext'
import { useErrorText } from '../i18n/useErrorText'
import { useForm } from '../lib/useForm'
import { useTitle } from '../lib/useTitle'
import { newPasswordProblem, requiredText } from '../lib/validation'

export function AccountPage() {
  const t = useT()
  const locale = useLocale()
  const errorText = useErrorText()
  useTitle(t('account.tab'))
  const { user, logout } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const welcome = params.get('welcome') === '1'
  const [profileMessage, setProfileMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null)
  const [passwordFailure, setPasswordFailure] = useState<string | null>(null)
  const [busy, setBusy] = useState<'profile' | 'password' | null>(null)

  const profile = useForm({ full_name: user?.full_name ?? '', phone: user?.phone ?? '' }, (values) => ({ full_name: requiredText(values.full_name, t('check.nameMissing')) }))
  const password = useForm({ current_password: '', new_password: '' }, (values) => ({
    current_password: requiredText(values.current_password, t('check.currentPasswordMissing')),
    new_password: newPasswordProblem(values.new_password, locale),
  }))

  const saveProfile = profile.submit(async (values) => {
    setBusy('profile')
    setProfileMessage(null)
    try {
      const result = await updateMe({ full_name: values.full_name.trim(), phone: values.phone.trim() })
      setUser(result.data)
      setProfileMessage({ kind: 'success', text: t('account.saved') })
    } catch (error) {
      const problem = asApiError(error)
      if (problem.fields.full_name || problem.fields.phone) {
        profile.setServerErrors({ full_name: problem.fields.full_name && describeField(problem.fields.full_name, locale), phone: problem.fields.phone && describeField(problem.fields.phone, locale) })
      } else setProfileMessage({ kind: 'error', text: errorText(problem) })
    } finally {
      setBusy(null)
    }
  })

  const savePassword = password.submit(async (values) => {
    setBusy('password')
    setPasswordFailure(null)
    try {
      await changePassword(values.current_password, values.new_password)
      await logout()
      navigate('/login?notice=signed-out-everywhere', { replace: true })
    } catch (error) {
      const problem = asApiError(error)
      if (problem.status === 401 || problem.code === 'unauthorized') password.setServerErrors({ current_password: t('account.wrongPassword') })
      else setPasswordFailure(errorText(problem))
    } finally {
      setBusy(null)
    }
  })

  const resend = async () => {
    setVerifyMessage(null)
    try {
      await resendVerification()
      setVerifyMessage(t('panel.linkSent'))
    } catch (error) {
      setVerifyMessage(errorText(asApiError(error)))
    }
  }

  const signOut = async () => {
    await logout()
    navigate('/')
  }

  if (!user) return null
  return (
    <div className="account">
      <h1>{t('account.title')}</h1>
      {welcome && !user.email_verified && (
        <Alert kind="success" title={t('account.welcome')}>
          {t('account.welcomeBody', { email: user.email })}
        </Alert>
      )}

      <div className="account-grid">
        <section className="panel stack" aria-labelledby="profile">
          <h2 id="profile">{t('account.details')}</h2>
          {profileMessage && <Alert kind={profileMessage.kind}>{profileMessage.text}</Alert>}
          <form className="form-grid" onSubmit={saveProfile} noValidate>
            <p className="muted">{t('account.email', { email: user.email })}</p>
            {user.email_verified ? (
              <p className="account-verified">{t('account.verified')}</p>
            ) : (
              <>
                <Alert kind="warning" title={t('account.notVerified')}>
                  {t('account.notVerifiedBody', { email: user.email })}
                </Alert>
                <div>
                  <button type="button" className="btn" onClick={resend}>
                    {t('panel.sendLink')}
                  </button>
                </div>
                {verifyMessage && <p role="status">{verifyMessage}</p>}
              </>
            )}
            <TextField label={t('account.fullName')} autoComplete="name" {...profile.bind('full_name')} />
            <TextField label={t('account.phone')} type="tel" autoComplete="tel" inputMode="tel" optional {...profile.bind('phone')} />
            <Button type="submit" className="btn btn-primary" busy={busy === 'profile'}>{t('account.save')}</Button>
          </form>
        </section>

        <section className="panel stack" aria-labelledby="password">
          <h2 id="password">{t('account.changePassword')}</h2>
          {passwordFailure && <Alert kind="error">{passwordFailure}</Alert>}
          <form className="form-grid" onSubmit={savePassword} noValidate>
            <p className="muted">{t('account.changeNote')}</p>
            <TextField label={t('account.currentPassword')} type="password" autoComplete="current-password" {...password.bind('current_password')} />
            <TextField label={t('account.newPassword')} type="password" autoComplete="new-password" hint={t('account.passwordHint')} {...password.bind('new_password')} />
            <Button type="submit" className="btn btn-primary" busy={busy === 'password'}>{t('account.changeButton')}</Button>
          </form>
        </section>

        <ul className="panel account-links">
          <li>
            <Link className="account-link" to="/membership">
              {t('settings.membership')}
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </Link>
          </li>
          <li>
            <Link className="account-link" to="/help">
              {t('account.help')}
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </Link>
          </li>
          <li className="account-signout">
            <p className="muted">{t('account.signOutNote')}</p>
            <button type="button" className="btn" onClick={signOut}>
              {t('account.signOut')}
            </button>
          </li>
        </ul>
      </div>
    </div>
  )
}
