import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { renderApp, resetApp } from '../test/helpers'
import { NotFoundPage } from './NotFoundPage'

afterEach(resetApp)

describe('the not found page', () => {
  it('has one level 1 heading and a way back to the cars', () => {
    renderApp(<NotFoundPage />)
    expect(screen.getByRole('heading', { level: 1, name: 'We could not find that page' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Find a car' })).toHaveAttribute('href', '/')
  })
})
