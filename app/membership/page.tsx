import type { Metadata } from 'next'
import { RequireAuth } from '../../src/auth/RequireAuth'
import { MembershipPage } from '../../src/views/MembershipPage'

export const metadata: Metadata = { title: 'Membership', robots: { index: false } }

export default function Page() {
  return (
    <RequireAuth>
      <MembershipPage />
    </RequireAuth>
  )
}
