'use client'

import { Link } from '~nav'
import { getBusiness, getMembership } from '../api/queries'
import { useAuth } from '../auth/AuthContext'
import { useT } from '../i18n/I18nContext'
import { Rich } from '../i18n/Rich'
import { formatRupiah } from '../lib/money'
import { useResource } from '../lib/useResource'

export function DepositNote() {
  const t = useT()
  const { user, restoring } = useAuth()
  const { state } = useResource(
    async (signal) => {
      if (restoring) return null
      if (user) {
        const { data } = await getMembership(signal)
        return { amount: data.deposit_amount, status: data.status }
      }
      return { amount: (await getBusiness(signal)).data.member_deposit, status: 'draft' as const }
    },
    [user?.id, restoring],
  )
  const found = state.status === 'ready' ? state.data : null
  if (!found || !found.amount) return null
  if (found.status === 'active') return <p>{t('deposit.member')}</p>
  const pending = found.status === 'submitted' || found.status === 'survey' || found.status === 'verification'
  return (
    <div>
      <p>
        <Rich text={t(pending ? 'deposit.pending' : 'deposit.due', { amount: formatRupiah(found.amount) })} />
      </p>
      <Link className="back-link deposit-link" to="/membership">
        {t(pending ? 'deposit.follow' : 'deposit.apply')}
      </Link>
    </div>
  )
}
