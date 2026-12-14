import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App.jsx'
import { createTraveler, initialOrder } from './state/initialOrder.js'
import { OrderContext } from './state/orderContext.js'
import { OrderProvider } from './state/OrderContext.jsx'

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
    paymentDetails: {
      serviceId: 'administration-cancellation-fee',
      description: 'Cancelled order',
      orderId: 'TVP-1',
      amount: '99.50',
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

describe('payment flow', () => {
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
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Make a payment')
    expect(screen.getByText('Enter your first name')).toBeInTheDocument()
    expect(screen.getByText('Select the service you are paying for')).toBeInTheDocument()
    expect(screen.getByText('Enter the amount to pay, for example 49.99')).toBeInTheDocument()
    expect(screen.getByText('Accept the Terms & Conditions to continue')).toBeInTheDocument()
  })

  it('goes from details to review to payment, with the amount as the total', async () => {
    const user = userEvent.setup()
    render(
      <OrderHarness order={validDetailsOrder()}>
        <App />
      </OrderHarness>,
    )

    expect(screen.getAllByText('$99.50').length).toBeGreaterThan(0)
    await user.click(screen.getByRole('button', { name: 'Next step' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Review your payment')
    expect(screen.getByText('Administration/Cancellation Fee', { selector: 'dd' })).toBeInTheDocument()
    expect(screen.getByText('Analytical Engines')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Continue to payment' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Payment')
    expect(screen.queryByText('Promo code')).not.toBeInTheDocument()
  })
})
