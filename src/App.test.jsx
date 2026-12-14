import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App.jsx'
import { createTraveler, initialOrder } from './state/initialOrder.js'
import { OrderContext } from './state/orderContext.js'
import { OrderProvider } from './state/OrderContext.jsx'
import { formatDisplayDate } from './state/validation.js'

function tomorrow() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return formatDisplayDate(date)
}

function validDetailsOrder() {
  return {
    ...initialOrder,
    travelers: [
      {
        ...createTraveler('t1'),
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@example.com',
        phone: '(555) 010 01 99',
        company: 'Analytical Engines',
      },
    ],
    appointmentDetails: {
      officeId: 'vip-atlanta-ga-3133-maple-dr-ste-240',
      date: tomorrow(),
      hour: '1130',
      description: 'Document drop-off',
      orderId: '',
      feeAccepted: true,
    },
    consents: { terms: true, sms: false },
  }
}

function OrderHarness({ order, children }) {
  const [value, setOrder] = useState(order)
  return (
    <OrderContext.Provider value={{ order: value, setOrder }}>
      {children}
    </OrderContext.Provider>
  )
}

describe('appointment flow', () => {
  afterEach(cleanup)

  it('shows three steps and blocks Next until the details are valid', async () => {
    const user = userEvent.setup()
    render(
      <OrderProvider>
        <App />
      </OrderProvider>,
    )

    expect(screen.getByText('Your details')).toBeInTheDocument()
    expect(screen.queryByText('VIP Services')).not.toBeInTheDocument()
    const next = screen.getByRole('button', { name: 'Next step' })
    expect(next).toHaveAttribute('aria-disabled', 'true')
    await user.click(next)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Schedule an appointment')
    expect(screen.getByText('Select the office you want to visit')).toBeInTheDocument()
    expect(screen.getByText('Select an appointment date')).toBeInTheDocument()
    expect(screen.getByText('Select an appointment time')).toBeInTheDocument()
    expect(screen.getByText('Tell us the reason for your visit')).toBeInTheDocument()
    expect(screen.getByText('Accept the reservation fee to continue')).toBeInTheDocument()
  })

  it('goes from details to review to payment, with the $79 fee as the total', async () => {
    const user = userEvent.setup()
    render(
      <OrderHarness order={validDetailsOrder()}>
        <App />
      </OrderHarness>,
    )

    expect(screen.getAllByText('$79.00').length).toBeGreaterThan(0)
    await user.click(screen.getByRole('button', { name: 'Next step' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Review your appointment')
    expect(screen.getByText('Atlanta, GA (3133 Maple Dr., Ste. 240)')).toBeInTheDocument()
    expect(screen.getByText('11:30 AM')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Continue to payment' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Payment')
    expect(screen.queryByText('Promo code')).not.toBeInTheDocument()
  })
})
