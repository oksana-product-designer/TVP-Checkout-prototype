import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { createTraveler, initialOrder } from '../../state/initialOrder.js'
import { OrderContext } from '../../state/orderContext.js'
import { OrderProvider } from '../../state/OrderContext.jsx'
import { getServiceSubtotal } from '../../state/totals.js'
import { useOrder } from '../../state/useOrder.js'
import { isStepValid } from '../../state/validation.js'
import { ServiceStep } from './ServiceStep.jsx'

function SubtotalProbe() {
  const { order } = useOrder()
  return <output aria-label="Subtotal">{getServiceSubtotal(order)}</output>
}

function renderStep() {
  render(
    <OrderProvider>
      <ServiceStep />
      <SubtotalProbe />
    </OrderProvider>,
  )
}

function offeredServices() {
  return within(screen.getByRole('group', { name: 'Select services to get started' }))
    .getAllByRole('button').map((button) => button.textContent)
}

function block(title) {
  return screen.getByRole('heading', { name: title }).closest('.service-block')
}

async function choosePassport(user, title, service) {
  await user.click(within(block(title)).getByRole('combobox', { name: 'Select a passport service' }))
  await user.click(screen.getByRole('option', { name: service }))
}

describe('ServiceStep: more than one passport or visa', () => {
  afterEach(cleanup)

  it('adds a second passport block that offers only the services not chosen yet', async () => {
    const user = userEvent.setup()
    renderStep()

    await user.click(screen.getByRole('button', { name: 'Passport' }))
    await choosePassport(user, 'Passport', 'Passport renewal')
    await user.click(screen.getByRole('button', { name: 'Add another passport service' }))

    expect(screen.getByRole('heading', { name: 'Passport 1' })).toBeInTheDocument()
    await user.click(within(block('Passport 2')).getByRole('combobox', { name: 'Select a passport service' }))
    const offered = screen.getAllByRole('option').map((option) => option.textContent)
    expect(offered).not.toContain('Passport renewal')
    await user.click(screen.getByRole('option', { name: 'Passport name change' }))

    expect(screen.getByRole('status', { name: 'Subtotal' })).toHaveTextContent(String(259 + 189))
  })

  it('removes one passport block and keeps the other', async () => {
    const user = userEvent.setup()
    renderStep()

    await user.click(screen.getByRole('button', { name: 'Passport' }))
    await user.click(screen.getByRole('button', { name: 'Add another passport service' }))
    await user.click(screen.getByRole('button', { name: 'Remove Passport 2' }))

    expect(screen.getByRole('heading', { name: 'Passport' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Passport 2' })).not.toBeInTheDocument()
  })

  it('stops offering the link once every passport service has a block', async () => {
    const user = userEvent.setup()
    renderStep()

    await user.click(screen.getByRole('button', { name: 'Passport' }))
    for (let i = 0; i < 3; i += 1) {
      await user.click(screen.getByRole('button', { name: 'Add another passport service' }))
    }

    expect(screen.getByRole('heading', { name: 'Passport 4' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add another passport service' })).not.toBeInTheDocument()
  })

  it('works the same way for visas', async () => {
    const user = userEvent.setup()
    renderStep()

    await user.click(screen.getByRole('button', { name: 'Visa' }))
    await user.type(within(block('Visa')).getByRole('combobox', { name: 'Select a country' }), 'Albania')
    await user.click(screen.getByRole('option', { name: 'Albania' }))
    await user.click(screen.getByRole('button', { name: 'Add another visa' }))

    expect(screen.getByRole('heading', { name: 'Visa 1' })).toBeInTheDocument()
    await user.type(within(block('Visa 2')).getByRole('combobox', { name: 'Select a country' }), 'Al')
    expect(screen.getByRole('option', { name: 'Algeria' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Albania' })).not.toBeInTheDocument()
    await user.keyboard('{Escape}')

    await user.click(screen.getByRole('button', { name: 'Remove Visa 2' }))
    expect(screen.getByRole('heading', { name: 'Visa' })).toBeInTheDocument()
  })

  it('adds a Legalization box and prices it per document', async () => {
    const user = userEvent.setup()
    renderStep()

    await user.click(screen.getByRole('button', { name: 'Legalization' }))
    const box = block('Legalization')
    expect(within(box).queryByRole('radiogroup')).not.toBeInTheDocument()

    await user.type(within(box).getByRole('combobox', { name: 'Documents to be used in' }), 'Albania')
    await user.click(screen.getByRole('option', { name: 'Albania' }))
    expect(screen.getByRole('status', { name: 'Subtotal' })).toHaveTextContent('99')

    await user.click(within(box).getByRole('combobox', { name: 'Number of documents to be legalized' }))
    await user.click(screen.getByRole('option', { name: '2' }))
    expect(screen.getByRole('status', { name: 'Subtotal' })).toHaveTextContent(String(2 * 99))

    expect(screen.queryByRole('button', { name: 'Add another legalization' })).not.toBeInTheDocument()
  })

  it('keeps the service dropdown enabled and carries the details to a new choice', async () => {
    const user = userEvent.setup()
    renderStep()

    await user.click(screen.getByRole('button', { name: 'Passport' }))
    await choosePassport(user, 'Passport', 'Passport renewal')
    const box = block('Passport')
    await user.click(within(box).getByRole('combobox', { name: 'Processing speed' }))
    await user.click(screen.getByRole('option', { name: /^2 weeks/ }))
    await user.click(within(box).getByRole('checkbox'))

    const service = within(box).getByRole('combobox', { name: 'Select a passport service' })
    expect(service).toBeEnabled()
    await choosePassport(user, 'Passport', 'Passport name change')

    expect(within(box).getByRole('combobox', { name: 'Processing speed' })).toHaveValue('2 weeks')
    expect(within(box).getByRole('checkbox')).toBeChecked()
  })

  it('adds a Translation box priced by language, pages and service level', async () => {
    const user = userEvent.setup()
    renderStep()

    await user.click(screen.getByRole('button', { name: 'More services' }))
    await user.click(screen.getByRole('button', { name: 'Translation' }))
    const box = block('Translation')
    expect(within(box).getByRole('radio', { name: 'Standard' })).toHaveAttribute('aria-checked', 'true')
    expect(within(box).getByRole('button', { name: 'About Number of pages to be translated' })).toBeInTheDocument()

    const time = within(box).getByRole('combobox', { name: 'Processing time' })
    expect(time).toBeDisabled()
    expect(time).toHaveValue('5-6 days')

    await user.type(within(box).getByRole('combobox', { name: /Language/ }), 'Arab')
    await user.click(screen.getByRole('option', { name: 'Arabic' }))
    expect(screen.getByRole('status', { name: 'Subtotal' })).toHaveTextContent('124')

    await user.click(within(box).getByRole('combobox', { name: 'Number of pages to be translated' }))
    await user.click(screen.getByRole('option', { name: '2-3' }))
    await user.click(within(box).getByRole('radio', { name: 'Expedited' }))
    expect(time).toHaveValue('3-5 days')
    expect(screen.getByRole('status', { name: 'Subtotal' })).toHaveTextContent(String(234 + 30))
  })
})

describe('ServiceStep: More services', () => {
  afterEach(cleanup)

  const DEFAULT = ['Passport', 'Visa', 'Legalization']
  const ALL = [...DEFAULT, 'Translation', 'Medical exam', 'FBI background check']

  function OrderHarness({ order }) {
    const [value, setOrder] = useState(order)
    return (
      <OrderContext.Provider value={{ order: value, setOrder }}>
        <ServiceStep />
        <output aria-label="Valid">{String(isStepValid(value, 2))}</output>
      </OrderContext.Provider>
    )
  }

  function orderWith(selections) {
    return { ...initialOrder, travelers: [{ ...createTraveler('t1'), serviceSelections: selections }] }
  }

  it('shows three services, opens to all six and closes again', async () => {
    const user = userEvent.setup()
    renderStep()
    expect(offeredServices()).toEqual([...DEFAULT, 'More services'])

    await user.click(screen.getByRole('button', { name: 'More services' }))
    expect(offeredServices()).toEqual([...ALL, 'Less services'])
    expect(screen.getByRole('button', { name: 'Less services' })).toHaveFocus()
    expect(screen.getByRole('button', { name: 'Less services' })).toHaveAttribute('aria-expanded', 'true')

    await user.click(screen.getByRole('button', { name: 'Less services' }))
    expect(offeredServices()).toEqual([...DEFAULT, 'More services'])
  })

  it('keeps a chosen extra service visible when the list is closed', async () => {
    const user = userEvent.setup()
    renderStep()
    await user.click(screen.getByRole('button', { name: 'More services' }))
    await user.click(screen.getByRole('button', { name: 'FBI background check' }))
    await user.click(screen.getByRole('button', { name: 'Less services' }))

    expect(offeredServices()).toEqual([...DEFAULT, 'FBI background check', 'More services'])
    expect(block('FBI background check')).toBeInTheDocument()
  })

  it('needs an exam country with an online price, and nothing for FBI background check', async () => {
    const user = userEvent.setup()
    render(<OrderHarness order={orderWith([
      { id: 's1', kind: 'medical-exam', serviceId: '' },
      { id: 's2', kind: 'fbi-check', serviceId: '' },
    ])} />)
    const medical = within(block('Medical exam'))
    const valid = screen.getByRole('status', { name: 'Valid' })
    const fbi = within(block('FBI background check'))
    expect(fbi.getByLabelText('Service')).toHaveValue('Expedited ($99)')
    expect(fbi.queryByLabelText(/^Street address/)).not.toBeInTheDocument()
    expect(valid).toHaveTextContent('false')

    await user.click(medical.getByRole('combobox', { name: /^Medical exam for country/ }))
    await user.click(screen.getByRole('option', { name: 'China' }))
    expect(medical.getByText(/Please call Travel Visa Pro/)).toBeInTheDocument()
    expect(valid).toHaveTextContent('false')

    await user.tab()
    await user.click(medical.getByRole('combobox', { name: /^Medical exam for country/ }))
    await user.click(screen.getByRole('option', { name: 'Spain' }))
    expect(medical.queryByText(/Please call Travel Visa Pro/)).not.toBeInTheDocument()
    expect(valid).toHaveTextContent('true')
  })

  it('starts expanded when an extra service is in the order and stays so after removing it', async () => {
    const user = userEvent.setup()
    render(<OrderHarness order={orderWith([{ id: 's1', kind: 'medical-exam', serviceId: '' }])} />)
    expect(offeredServices()).toEqual([...ALL, 'Less services'])

    await user.click(screen.getByRole('button', { name: 'Remove Medical exam' }))
    expect(screen.queryByRole('heading', { name: 'Medical exam' })).not.toBeInTheDocument()
    expect(offeredServices()).toEqual([...ALL, 'Less services'])
  })
})
