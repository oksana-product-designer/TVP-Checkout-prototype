import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { OrderProvider } from '../../state/OrderContext.jsx'
import { ReviewStep } from './ReviewStep.jsx'

describe('ReviewStep note', () => {
  afterEach(cleanup)

  it('shows an optional note field that keeps what is typed', async () => {
    const user = userEvent.setup()
    render(
      <OrderProvider>
        <ReviewStep onEdit={() => {}} />
      </OrderProvider>,
    )

    expect(screen.getByRole('heading', { name: 'Note to the order' })).toBeInTheDocument()
    const note = screen.getByRole('textbox', { name: 'Note' })
    expect(note).not.toBeRequired()
    expect(screen.queryByRole('button', { name: /note/i })).not.toBeInTheDocument()

    await user.type(note, 'Call before delivery')
    expect(note).toHaveValue('Call before delivery')
  })
})
