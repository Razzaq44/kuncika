'use client'

import { useId, useState } from 'react'
import { asApiError, describeField } from '../api/errors'
import { getMembership, resendVerification, saveMembership, submitMembership, uploadMemberDocument, type MemberDocument, type Membership } from '../api/queries'
import { useAuth } from '../auth/AuthContext'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { PageHead } from '../components/PageHead'
import { ErrorState, LoadingState } from '../components/States'
import { Steps } from '../components/Steps'
import { TextField } from '../components/TextField'
import { useLocale, useT } from '../i18n/I18nContext'
import { useErrorText } from '../i18n/useErrorText'
import { formatDateTime } from '../lib/dates'
import { formatRupiah } from '../lib/money'
import { shrinkPhoto } from '../lib/photo'
import { useForm } from '../lib/useForm'
import { useResource } from '../lib/useResource'
import { useTitle } from '../lib/useTitle'

const kinds: MemberDocument[] = ['ktp', 'kk', 'sim', 'selfie', 'job', 'residence']
const stages = ['membership.submitted', 'membership.survey', 'membership.verification', 'membership.active'] as const
const stageOf = { submitted: 1, survey: 2, verification: 3, active: 5 } as const
const maxBytes = 5 * 1024 * 1024
const photoTypes = ['image/jpeg', 'image/png', 'image/webp']

export function MembershipPage() {
  const t = useT()
  useTitle(t('membership.title'))
  const { state, reload } = useResource((signal) => getMembership(signal), [])
  const [changed, setChanged] = useState<Membership | null>(null)
  const membership = changed ?? (state.status === 'ready' ? state.data.data : null)
  return (
    <div className="stack membership">
      <PageHead to="/settings" label={t('settings.title')} backLabel={t('settings.title')} />
      <h1>{t('membership.title')}</h1>
      {state.status === 'loading' && <LoadingState label={t('membership.loading')} />}
      {state.status === 'error' && <ErrorState title={t('membership.loadError')} error={state.error} onRetry={reload} />}
      {membership &&
        (membership.status === 'draft' || membership.status === 'rejected' || membership.status === 'revoked' ? (
          <Application membership={membership} onChange={setChanged} />
        ) : (
          <Progress membership={membership} />
        ))}
      {membership && membership.events.length > 0 && <History membership={membership} />}
    </div>
  )
}

function Progress({ membership }: { membership: Membership }) {
  const t = useT()
  const status = membership.status as keyof typeof stageOf
  return (
    <>
      <section className="panel stack" aria-labelledby="membership-status">
        <h2 id="membership-status">{t(`membership.${status}Title`)}</h2>
        <Steps current={stageOf[status]} steps={stages} name="membership.stepsLabel" />
        <p>{t(`membership.${status}Body`, { phone: membership.phone ?? '' })}</p>
      </section>
      <section className="panel stack" aria-labelledby="membership-details">
        <h2 id="membership-details">{t('membership.details')}</h2>
        <dl className="fact-list">
          {(
            [
              ['membership.nik', membership.nik],
              ['membership.kkNumber', membership.kk_number],
              ['membership.ktpAddress', membership.ktp_address],
              ['membership.domicile', membership.domicile_address],
              ['membership.phone', membership.phone],
            ] as const
          ).map(([label, value]) => (
            <div key={label}>
              <dt className="muted">{t(label)}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}

function Application({ membership, onChange }: { membership: Membership; onChange: (membership: Membership) => void }) {
  const t = useT()
  const locale = useLocale()
  const errorText = useErrorText()
  const { user } = useAuth()
  const [failure, setFailure] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [resent, setResent] = useState<string | null>(null)
  const [uploading, setUploading] = useState<MemberDocument | null>(null)
  const [documentErrors, setDocumentErrors] = useState<Partial<Record<MemberDocument, string>>>({})
  const [same, setSame] = useState(membership.ktp_address !== null && membership.ktp_address === membership.domicile_address)

  const digits = (value: string) => (/^\d{16}$/.test(value.trim()) ? undefined : t('check.digits16'))
  const address = (value: string) => (value.trim().length >= 10 && value.trim().length <= 300 ? undefined : t('check.address'))
  const form = useForm(
    {
      nik: membership.nik ?? '',
      kk_number: membership.kk_number ?? '',
      ktp_address: membership.ktp_address ?? '',
      domicile_address: membership.domicile_address ?? '',
      phone: membership.phone ?? user?.phone ?? '',
    },
    (values) => ({
      nik: digits(values.nik),
      kk_number: digits(values.kk_number),
      ktp_address: address(values.ktp_address),
      domicile_address: same ? undefined : address(values.domicile_address),
      phone: /^\+?\d[\d -]{7,18}$/.test(values.phone.trim()) ? undefined : t('check.phone'),
    }),
  )
  const domicile = same ? form.values.ktp_address : form.values.domicile_address
  const residenceNeeded = !same && domicile.trim().toLowerCase() !== form.values.ktp_address.trim().toLowerCase()
  const asked = kinds.filter((kind) => kind !== 'residence' || residenceNeeded)

  const upload = async (kind: MemberDocument, file: File) => {
    const problem = !photoTypes.includes(file.type) ? t('membership.badType') : undefined
    setDocumentErrors((current) => ({ ...current, [kind]: problem }))
    if (problem) return
    setUploading(kind)
    try {
      const photo = file.size > maxBytes ? await shrinkPhoto(file).catch(() => file) : file
      if (photo.size > maxBytes) {
        setDocumentErrors((current) => ({ ...current, [kind]: t('membership.tooLarge') }))
        return
      }
      onChange((await uploadMemberDocument(kind, photo)).data)
    } catch (error) {
      setDocumentErrors((current) => ({ ...current, [kind]: errorText(asApiError(error)) }))
    } finally {
      setUploading(null)
    }
  }

  const submit = form.submit(async (values) => {
    const missing = asked.filter((kind) => !membership.documents[kind])
    if (missing.length > 0) {
      setDocumentErrors(Object.fromEntries(missing.map((kind) => [kind, t('membership.needDocument')])))
      form.setServerErrors({})
      return
    }
    setBusy(true)
    setFailure(null)
    try {
      await saveMembership({
        nik: values.nik.trim(),
        kk_number: values.kk_number.trim(),
        ktp_address: values.ktp_address.trim(),
        domicile_address: (same ? values.ktp_address : values.domicile_address).trim(),
        phone: values.phone.trim(),
      })
      onChange((await submitMembership()).data)
      window.scrollTo?.(0, 0)
    } catch (error) {
      const problem = asApiError(error)
      const fields = Object.fromEntries(Object.entries(problem.fields).filter(([name]) => name in form.values).map(([name, text]) => [name, describeField(text, locale)]))
      if (Object.keys(fields).length > 0) form.setServerErrors(fields)
      else setFailure(errorText(problem))
    } finally {
      setBusy(false)
    }
  })

  const resend = async () => {
    setResent(null)
    try {
      await resendVerification()
      setResent(t('panel.linkSent'))
    } catch (error) {
      setResent(errorText(asApiError(error)))
    }
  }

  const unverified = user !== null && !user.email_verified
  return (
    <form className="stack" onSubmit={submit} noValidate>
      {membership.status === 'draft' ? (
        <div className="stack-small">
          <p>{membership.deposit_amount > 0 ? t('membership.intro', { amount: formatRupiah(membership.deposit_amount) }) : t('membership.introNone')}</p>
          <p className="muted">{t('membership.process')}</p>
        </div>
      ) : (
        <Alert kind="warning" title={t(`membership.${membership.status as 'rejected' | 'revoked'}`)}>
          {membership.reason && <p>{t('membership.reason', { reason: membership.reason })}</p>}
          <p>{t('membership.fixAndResend')}</p>
        </Alert>
      )}

      <section className="panel stack" aria-labelledby="membership-details">
        <h2 id="membership-details">{t('membership.details')}</h2>
        <div className="form-grid">
          <TextField label={t('membership.nik')} hint={t('membership.nikHint')} inputMode="numeric" autoComplete="off" {...form.bind('nik')} />
          <TextField label={t('membership.kkNumber')} hint={t('membership.kkHint')} inputMode="numeric" autoComplete="off" {...form.bind('kk_number')} />
          <TextField label={t('membership.ktpAddress')} autoComplete="street-address" {...form.bind('ktp_address')} />
          <label className="choice">
            <input type="checkbox" checked={same} onChange={(event) => setSame(event.target.checked)} />
            <span>{t('membership.sameAddress')}</span>
          </label>
          {!same && <TextField label={t('membership.domicile')} autoComplete="off" {...form.bind('domicile_address')} />}
          <TextField label={t('membership.phone')} type="tel" autoComplete="tel" inputMode="tel" {...form.bind('phone')} />
        </div>
      </section>

      <section className="panel stack-small" aria-labelledby="membership-documents">
        <h2 id="membership-documents">{t('membership.documents')}</h2>
        <p className="muted">{t('membership.documentsNote')}</p>
        <ul className="doc-list">
          {asked.map((kind) => (
            <DocumentRow key={kind} kind={kind} uploaded={membership.documents[kind]} busy={uploading === kind} disabled={uploading !== null} error={membership.documents[kind] && documentErrors[kind] === t('membership.needDocument') ? undefined : documentErrors[kind]} onPick={(file) => upload(kind, file)} />
          ))}
        </ul>
      </section>

      {failure && <Alert kind="error">{failure}</Alert>}
      {unverified && (
        <Alert kind="warning" title={t('panel.verifyTitle')}>
          <p>{t('membership.verifyBody', { email: user.email })}</p>
          <button type="button" className="btn" onClick={resend}>
            {t('panel.sendLink')}
          </button>
          {resent && <p role="status">{resent}</p>}
        </Alert>
      )}
      <Button type="submit" className="btn btn-primary" busy={busy} disabled={unverified || uploading !== null}>
        {t(membership.status === 'draft' ? 'membership.send' : 'membership.sendAgain')}
      </Button>
    </form>
  )
}

type RowProps = { kind: MemberDocument; uploaded: boolean; busy: boolean; disabled: boolean; error?: string; onPick: (file: File) => void }

function DocumentRow({ kind, uploaded, busy, disabled, error, onPick }: RowProps) {
  const t = useT()
  const id = useId()
  const name = t(`membership.doc.${kind}`)
  return (
    <li>
      <div className="doc-text">
        <strong>{name}</strong>
        <span id={`${id}-state`} className={uploaded && !busy ? 'doc-done' : 'muted'} role="status">
          {busy ? `${t('membership.uploading')}…` : uploaded ? `✓ ${t('membership.uploaded')}` : t('membership.missing')}
        </span>
        {error && (
          <span id={`${id}-error`} className="field-error">
            {error}
          </span>
        )}
      </div>
      <label className="btn doc-pick" htmlFor={id}>
        {t(uploaded ? 'membership.replace' : 'membership.choose')}
        <span className="visually-hidden"> {t('membership.forDocument', { name })}</span>
        <input
          id={id}
          className="visually-hidden"
          type="file"
          accept={photoTypes.join(',')}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-state ${id}-error` : `${id}-state`}
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) onPick(file)
          }}
        />
      </label>
    </li>
  )
}

function History({ membership }: { membership: Membership }) {
  const t = useT()
  const locale = useLocale()
  return (
    <section className="stack-small" aria-labelledby="membership-history">
      <h2 id="membership-history">{t('membership.history')}</h2>
      <ul>
        {membership.events.map((event) => (
          <li key={`${event.created_at}-${event.status}`}>
            {formatDateTime(event.created_at, locale)} · {t(`membership.${event.status}`)}
            {event.note ? ` · ${event.note}` : ''}
          </li>
        ))}
      </ul>
    </section>
  )
}
