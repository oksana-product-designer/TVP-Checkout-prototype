import { useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { OrderProvider } from '../../state/OrderContext.jsx'
import { isStepValid } from '../../state/validation.js'
import { useOrder } from '../../state/useOrder.js'
import { PaymentStep } from './PaymentStep.jsx'

function PaymentWithNext() {
  const { order } = useOrder()
  const [attempted, setAttempted] = useState(false)

  return (
    <>
      <PaymentStep attempted={attempted} />
      <button
        type="button"
        onClick={() => {
          if (!isStepValid(order, 6)) setAttempted(true)
        }}
      >
        Next step
      </button>
    </>
  )
}

describe('PaymentStep', () => {
  afterEach(cleanup)

  it('shows card number and expiration errors only after Next, then clears them', async () => {
    const user = userEvent.setup()
    render(
      <OrderProvider>
        <PaymentWithNext />
      </OrderProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Card' }))
    const card = screen.getByRole('textbox', { name: 'Card number' })
    const expiration = screen.getByRole('textbox', { name: 'Expiration date' })
    await user.type(card, '4')
    await user.type(expiration, '1')

    expect(screen.queryByText('Enter a valid card number')).not.toBeInTheDocument()
    expect(screen.queryByText('Enter a date in the format MM/YY')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Next step' }))
    expect(screen.getByText('Enter a valid card number')).toBeInTheDocument()
    expect(screen.getByText('Enter a date in the format MM/YY')).toBeInTheDocument()

    fireEvent.change(card, { target: { value: '4242424242424242' } })
    fireEvent.change(expiration, { target: { value: '1230' } })
    expect(screen.queryByText('Enter a valid card number')).not.toBeInTheDocument()
    expect(screen.queryByText('Enter a date in the format MM/YY')).not.toBeInTheDocument()
  })
})

describe('PaymentStep terms', () => {
  afterEach(cleanup)

  it('requires Terms & Conditions and clears the error when checked', async () => {
    const user = userEvent.setup()
    render(
      <OrderProvider>
        <PaymentWithNext />
      </OrderProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'PayPal' }))
    await user.click(screen.getByRole('button', { name: 'Next step' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Accept the Terms & Conditions to continue')

    await user.click(screen.getByRole('checkbox', { name: /I have read and agree/ }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('PaymentStep Braintree widget', () => {
  afterEach(cleanup)

  it('opens on the method list, requires a choice, and switches methods', async () => {
    const user = userEvent.setup()
    render(
      <OrderProvider>
        <PaymentWithNext />
      </OrderProvider>,
    )

    expect(screen.getByText('Choose a way to pay')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Card',
      'PayPal',
      'PayPal Credit',
      'Google Pay',
    ])
    expect(screen.queryByRole('textbox', { name: 'Card number' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Next step' }))
    expect(screen.getAllByRole('alert').map((item) => item.textContent)).toEqual([
      'Choose a way to pay',
      'Accept the Terms & Conditions to continue',
    ])

    await user.click(screen.getByRole('button', { name: 'Card' }))
    expect(screen.getByRole('region', { name: 'Pay with card' })).toBeInTheDocument()
    expect(screen.getByText(/By paying with my card/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Choose another way to pay' }))
    await user.click(screen.getByRole('button', { name: 'PayPal' }))
    expect(screen.getByRole('region', { name: 'PayPal' })).toBeInTheDocument()
    expect(screen.getByText(/By paying with PayPal, I agree/)).toBeInTheDocument()
  })

  it('closes the method list on Place order so card errors show, and marks the current method', async () => {
    const user = userEvent.setup()
    function Harness() {
      const { order } = useOrder()
      const [token, setToken] = useState(0)
      const [attempted, setAttempted] = useState(false)
      return (
        <>
          <PaymentStep attempted={attempted} revealToken={token} />
          <button
            type="button"
            onClick={() => {
              if (!isStepValid(order, 6)) {
                setAttempted(true)
                setToken((current) => current + 1)
              }
            }}
          >
            Place order
          </button>
        </>
      )
    }
    render(
      <OrderProvider>
        <Harness />
      </OrderProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Card' }))
    await user.click(screen.getByRole('button', { name: 'Choose another way to pay' }))
    expect(screen.getByRole('button', { name: 'Card' })).toHaveAttribute('aria-current', 'true')
    expect(screen.queryByText(/By paying with my card/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Place order' }))
    expect(screen.getByRole('region', { name: 'Pay with card' })).toBeInTheDocument()
    expect(screen.getByText('Enter a valid card number')).toBeInTheDocument()
  })
})
