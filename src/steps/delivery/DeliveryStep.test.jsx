import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { initialOrder } from '../../state/initialOrder.js'
import { OrderContext } from '../../state/orderContext.js'
import { OrderProvider } from '../../state/OrderContext.jsx'
import { getSummaryTree } from '../../state/summary.js'
import { isStepValid, SHOW_DELIVERY_ADDRESS } from '../../state/validation.js'
import { DeliveryStep } from './DeliveryStep.jsx'

function orderWith(...kinds) {
  const order = structuredClone(initialOrder)
  order.travelers[0].serviceSelections = kinds.map((kind, index) => ({ id: `s${index + 1}`, kind, serviceId: '' }))
  return order
}

// Renders the step with its order-level summary rows and whether Next is enabled.
function Harness({ initial }) {
  const [order, setOrder] = useState(initial)
  const rows = getSummaryTree(order).filter((row) => row.kind === 'order')
  return (
    <OrderContext.Provider value={{ order, setOrder }}>
      <DeliveryStep />
      <p data-testid="summary">{rows.map((row) => `${row.label} ${row.price}`).join(' | ')}</p>
      <p data-testid="valid">{String(isStepValid(order, 4))}</p>
    </OrderContext.Provider>
  )
}

describe('DeliveryStep', () => {
  afterEach(cleanup)

  it.skipIf(!SHOW_DELIVERY_ADDRESS)('sets State when Washington, DC is chosen', async () => {
    const user = userEvent.setup()
    render(
      <OrderProvider>
        <DeliveryStep />
      </OrderProvider>,
    )

    await user.click(screen.getByRole('combobox', { name: 'How will you deliver your documents?' }))
    await user.click(screen.getByRole('option', { name: 'Fedex 2nd Day Shipping ($24)' }))
    await user.type(screen.getByRole('combobox', { name: 'City' }), 'Washington')
    await user.click(screen.getByRole('option', { name: 'Washington, DC' }))

    expect(screen.getByRole('combobox', { name: 'State' })).toHaveValue('District of Columbia')
  })

  it.skipIf(!SHOW_DELIVERY_ADDRESS)('hides the address until FedEx, an own carrier, or an authorized location is chosen', async () => {
    const user = userEvent.setup()
    render(
      <OrderProvider>
        <DeliveryStep />
      </OrderProvider>,
    )

    expect(screen.queryByRole('heading', { name: 'Delivery address' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'How will you deliver your documents?' }))
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Fedex 2nd Day Shipping ($24)',
      'FedEx Priority (morning) Overnight ($49)',
      'I will ship on my own',
      'Personal Delivery To TVP VIP Office',
      'Personal Delivery To TVP Authorized Location',
    ])
    await user.click(screen.getByRole('option', { name: 'Personal Delivery To TVP VIP Office' }))
    await user.click(screen.getByRole('combobox', { name: 'How should we return them?' }))
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'FedEx 2nd Day Shipping ($24)',
      'FedEx Priority (morning) Overnight ($49)',
      'Personal Pickup From TVP VIP Office',
      'Personal Pickup From TVP Authorized Location',
      'I will provide a pre-paid, pre-addressed return label',
    ])
    await user.click(screen.getByRole('option', { name: 'Personal Pickup From TVP VIP Office' }))

    expect(screen.queryByRole('heading', { name: 'Delivery address' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'How should we return them?' }))
    await user.keyboard('{ArrowDown}')
    await user.click(screen.getByRole('option', { name: 'I will provide a pre-paid, pre-addressed return label' }))

    expect(screen.getByRole('textbox', { name: 'Street address' })).toBeEnabled()
  })

  it.skipIf(!SHOW_DELIVERY_ADDRESS)('hides the address when shipping on your own is paired with a pickup', async () => {
    const user = userEvent.setup()
    render(
      <OrderProvider>
        <DeliveryStep />
      </OrderProvider>,
    )

    await user.click(screen.getByRole('combobox', { name: 'How will you deliver your documents?' }))
    await user.click(screen.getByRole('option', { name: 'I will ship on my own' }))
    expect(screen.getByRole('heading', { name: 'Delivery address' })).toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'How should we return them?' }))
    await user.click(screen.getByRole('option', { name: 'Personal Pickup From TVP VIP Office' }))
    expect(screen.queryByRole('heading', { name: 'Delivery address' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'How should we return them?' }))
    await user.keyboard('{ArrowDown}')
    await user.click(screen.getByRole('option', { name: 'Personal Pickup From TVP Authorized Location' }))
    expect(screen.queryByRole('heading', { name: 'Delivery address' })).not.toBeInTheDocument()
  })

  it('lists TVP offices for the chosen option and copies drop-off into pickup', async () => {
    const user = userEvent.setup()
    render(
      <OrderProvider>
        <DeliveryStep />
      </OrderProvider>,
    )

    expect(screen.queryByRole('heading', { name: 'Drop-off and pickup' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'How will you deliver your documents?' }))
    await user.click(screen.getByRole('option', { name: 'Personal Delivery To TVP VIP Office' }))
    await user.click(screen.getByRole('combobox', { name: 'How should we return them?' }))
    await user.click(screen.getByRole('option', { name: 'Personal Pickup From TVP VIP Office' }))

    expect(screen.getByRole('heading', { name: 'Drop-off and pickup' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: /Drop-off location/ })).toHaveAttribute('placeholder', 'Search VIP offices')
    expect(screen.queryByRole('heading', { name: 'Delivery address' })).not.toBeInTheDocument()

    const dropOff = screen.getByRole('combobox', { name: /Drop-off location/ })
    await user.click(dropOff)
    expect(screen.getAllByRole('option')).toHaveLength(9)
    await user.type(dropOff, 'chicago')
    await user.click(screen.getByRole('option', { name: /Chicago, IL/ }))

    const pickup = screen.getByRole('combobox', { name: /Pickup location/ })
    expect(pickup).toHaveValue('Chicago, IL (211 W Wacker Dr STE 120)')

    await user.click(pickup)
    await user.click(screen.getByRole('option', { name: /Atlanta, GA/ }))
    expect(pickup).toHaveValue('Atlanta, GA (3133 Maple Dr., Ste. 240)')
    expect(dropOff).toHaveValue('Chicago, IL (211 W Wacker Dr STE 120)')
  })

  it('offers authorized locations without the VIP offices', async () => {
    const user = userEvent.setup()
    render(
      <OrderProvider>
        <DeliveryStep />
      </OrderProvider>,
    )

    await user.click(screen.getByRole('combobox', { name: 'How will you deliver your documents?' }))
    await user.click(screen.getByRole('option', { name: 'Personal Delivery To TVP Authorized Location' }))

    expect(screen.getByRole('heading', { name: 'Drop-off location' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: /Drop-off location/ })).toHaveAttribute('placeholder', 'Search authorized locations')
    await user.click(screen.getByRole('combobox', { name: /Drop-off location/ }))
    const options = screen.getAllByRole('option').map((option) => option.textContent)
    expect(options).toHaveLength(182)
    expect(options).not.toContain('Chicago, IL (211 W Wacker Dr STE 120)')
  })

  it('emails a digital-only order for free and ships printed documents only when asked', async () => {
    const user = userEvent.setup()
    const order = orderWith('visa')
    order.travelers[0].email = 'ada@example.com'
    // Left over from an earlier physical order: must not count for a digital-only one.
    order.delivery.inboundShippingId = 'fedex-overnight'
    render(<Harness initial={order} />)
    const summary = screen.getByTestId('summary')

    expect(screen.getByText(/we'll email your documents to ada@example.com as a PDF. No shipping needed./)).toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(summary).toHaveTextContent(/^Digital delivery \$0.00$/)
    expect(screen.getByTestId('valid')).toHaveTextContent('true')

    const printed = screen.getByRole('checkbox', { name: "I'd like printed documents shipped to me" })
    await user.click(printed)
    expect(screen.queryByRole('combobox', { name: 'How will you deliver your documents?' })).not.toBeInTheDocument()
    expect(screen.getByTestId('valid')).toHaveTextContent('false')
    await user.click(screen.getByRole('combobox', { name: 'How should we return them?' }))
    await user.click(screen.getByRole('option', { name: 'FedEx 2nd Day Shipping ($24)' }))
    expect(summary).toHaveTextContent('Digital delivery $0.00 | Ship back to you (FedEx 2nd Day Shipping ($24)) $24.00')
    expect(screen.getByTestId('valid')).toHaveTextContent('true')

    await user.click(printed)
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(summary).toHaveTextContent(/^Digital delivery \$0.00$/)
  })

  it('treats FBI background check plus Medical exam as digital-only', () => {
    render(<Harness initial={orderWith('medical-exam', 'fbi-check')} />)
    expect(screen.getByText(/we'll email your documents to you as a PDF/)).toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it.each(['passport', 'legalization', 'translation'])('keeps the questions for a visa plus %s order and adds the email line', (kind) => {
    render(<Harness initial={orderWith('visa', kind)} />)
    expect(screen.getAllByRole('combobox')).toHaveLength(2)
    expect(screen.getByText('Your digital services (Visa) will also be emailed to you as a PDF.')).toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    expect(screen.getByTestId('summary')).toBeEmptyDOMElement()
  })
})
