import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signIn } from '../test/data'
import { json, mockApi, renderApp, resetApp } from '../test/helpers'
import { MembershipPage } from './MembershipPage'

afterEach(resetApp)

const none = { ktp: false, kk: false, sim: false, selfie: false, residence: false, job: false }
const membership = (overrides: Record<string, unknown> = {}) =>
  json(200, {
    data: { status: 'draft', nik: null, kk_number: null, ktp_address: null, domicile_address: null, phone: null, reason: null, submitted_at: null, decided_at: null, documents: none, residence_required: false, events: [], deposit_amount: 1000000, ...overrides },
  })
const filled = { nik: '3174010101900001', kk_number: '3174010101900002', ktp_address: 'Jalan Melati 10, Jakarta', domicile_address: 'Jalan Melati 10, Jakarta', phone: '0812 3456 7890' }
const uploaded = { ktp: true, kk: true, sim: true, selfie: true, residence: false, job: true }

describe('the membership page', () => {
  it('explains the deposit and asks for the documents', async () => {
    signIn()
    mockApi({ 'GET /me/membership': membership() })
    renderApp(<MembershipPage />)
    expect(await screen.findByText(/you leave Rp 1.000.000/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Choose photo for Selfie holding your KTP/)).toBeInTheDocument()
    expect(screen.queryByLabelText(/Choose photo for Proof of where you live/)).not.toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Address where you live now'), 'Jalan Kenanga 5, Depok')
    expect(screen.getByLabelText(/Choose photo for Proof of where you live/)).toBeInTheDocument()
  })

  it('does not send an application that lacks documents', async () => {
    signIn()
    const calls = mockApi({ 'GET /me/membership': membership(filled) })
    renderApp(<MembershipPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Send application' }))
    expect(screen.getAllByText('Upload this document.')).toHaveLength(5)
    expect(calls.filter((call) => call.method !== 'GET')).toHaveLength(0)
  })

  it('uploads a photo, then saves the details and sends', async () => {
    signIn()
    const calls = mockApi({
      'GET /me/membership': membership({ ...filled, documents: { ...uploaded, ktp: false } }),
      'PUT /me/membership/documents/ktp': membership({ ...filled, documents: uploaded }),
      'PUT /me/membership': membership({ ...filled, documents: uploaded }),
      'POST /me/membership/submit': membership({ ...filled, status: 'submitted', documents: uploaded }),
    })
    renderApp(<MembershipPage />)
    await userEvent.upload(await screen.findByLabelText(/Choose photo for KTP/), new File(['x'], 'ktp.jpg', { type: 'image/jpeg' }))
    await screen.findByLabelText(/Replace for KTP/)
    await userEvent.click(screen.getByRole('button', { name: 'Send application' }))
    expect(await screen.findByRole('heading', { name: 'Your application was sent' })).toBeInTheDocument()
    await waitFor(() => expect(calls.map((call) => `${call.method} ${call.path}`)).toContain('POST /me/membership/submit'))
    expect(calls.find((call) => call.method === 'PUT' && call.path === '/me/membership')?.body).toMatchObject({ domicile_address: filled.ktp_address })
  })

  it('makes a photo over 5 MB smaller before sending it', async () => {
    signIn()
    vi.stubGlobal('createImageBitmap', async () => ({ width: 4000, height: 3000, close: () => undefined }))
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) => done(new Blob(['small'], { type: 'image/jpeg' })))
    const calls = mockApi({
      'GET /me/membership': membership(filled),
      'PUT /me/membership/documents/ktp': membership({ ...filled, documents: { ...none, ktp: true } }),
    })
    renderApp(<MembershipPage />)
    await userEvent.upload(await screen.findByLabelText(/Choose photo for KTP/), new File([new Uint8Array(6 * 1024 * 1024)], 'ktp.jpg', { type: 'image/jpeg' }))
    expect(await screen.findByLabelText(/Replace for KTP/)).toBeInTheDocument()
    expect(calls.some((call) => call.method === 'PUT')).toBe(true)
  })

  it('shows why an application was not approved and lets it be sent again', async () => {
    signIn()
    mockApi({ 'GET /me/membership': membership({ ...filled, status: 'rejected', reason: 'The KTP photo is blurred', documents: uploaded }) })
    renderApp(<MembershipPage />)
    expect(await screen.findByText('Reason: The KTP photo is blurred')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send application again' })).toBeEnabled()
  })

  it('tells a customer the survey is today', async () => {
    signIn()
    mockApi({ 'GET /me/membership': membership({ ...filled, status: 'survey', documents: uploaded }) })
    renderApp(<MembershipPage />)
    expect(await screen.findByRole('heading', { name: 'The survey is today' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Send application/ })).not.toBeInTheDocument()
  })
})
