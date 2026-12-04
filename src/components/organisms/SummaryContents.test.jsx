import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { SummaryContents } from './SummaryContents.jsx'

function applicant(id, number) {
  return {
    id,
    kind: 'applicant',
    label: `Applicant ${number}`,
    price: '$99.00',
    children: [{ id: `${id}-legalization`, label: `Legalization ${number}`, price: '$99.00', children: [] }],
  }
}

function Harness({ summary }) {
  const [openGroups, setOpenGroups] = useState({})
  return (
    <SummaryContents
      summary={summary}
      openGroups={openGroups}
      onToggle={(id, open) => setOpenGroups((current) => ({ ...current, [id]: open ?? !current[id] }))}
    />
  )
}

describe('SummaryContents', () => {
  afterEach(cleanup)

  it('shows the services of a single Applicant open, and can still collapse them', async () => {
    const user = userEvent.setup()
    render(<Harness summary={[applicant('t1', 1)]} />)

    const row = screen.getByRole('button', { name: /Applicant 1/ })
    expect(row).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Legalization 1')).toBeInTheDocument()

    await user.click(row)
    expect(row).toHaveAttribute('aria-expanded', 'false')
  })

  it('starts each Applicant collapsed when there are several', () => {
    render(<Harness summary={[applicant('t1', 1), applicant('t2', 2)]} />)

    expect(screen.getByRole('button', { name: /Applicant 1/ })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('button', { name: /Applicant 2/ })).toHaveAttribute('aria-expanded', 'false')
  })
})
