import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { createTraveler, initialOrder } from '../../state/initialOrder.js'
import { OrderContext } from '../../state/orderContext.js'
import { VipStep } from './VipStep.jsx'

function Harness({ applicants }) {
  const [order, setOrder] = useState(() => ({
    ...structuredClone(initialOrder),
    travelers: Array.from({ length: applicants }, (_, index) => createTraveler(`t${index + 1}`)),
  }))
  return <OrderContext.Provider value={{ order, setOrder }}><VipStep /></OrderContext.Provider>
}

const executive = () => document.getElementById('vip-package-executive')

describe('VipStep with Executive Club', () => {
  afterEach(cleanup)

  it.each([1, 2])('shows no message for %i applicant(s)', async (applicants) => {
    render(<Harness applicants={applicants} />)
    expect(screen.getByText('Covers up to 2 applicants')).toBeInTheDocument()
    await userEvent.click(executive())
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it.each([[3, '1 applicant'], [4, '2 applicants']])('asks for a package for the others with %i applicants', async (applicants, others) => {
    const user = userEvent.setup()
    render(<Harness applicants={applicants} />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    await user.click(executive())
    expect(screen.getByRole('status')).toHaveTextContent(`Executive Club covers 2 applicants. Choose a package for the other ${others}.`)
    expect(screen.getByRole('radio', { name: 'VIP Lite (free)' })).toBeChecked()

    await user.click(screen.getByRole('radio', { name: 'VIP Concierge ($299 per applicant)' }))
    expect(screen.getByRole('radio', { name: 'VIP Concierge ($299 per applicant)' })).toBeChecked()

    await user.click(document.getElementById('vip-package-lite'))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
