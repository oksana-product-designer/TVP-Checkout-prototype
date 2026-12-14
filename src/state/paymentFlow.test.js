import { describe, expect, it } from 'vitest'
import { initialOrder } from './initialOrder.js'
import { formatAmountInput, getPaymentSummaryTree, getPaymentTotal, paymentDetailsErrors } from './paymentFlow.js'

function withDetails(patch) {
  return { ...initialOrder, paymentDetails: { ...initialOrder.paymentDetails, ...patch } }
}

describe('payment flow state', () => {
  it('keeps digits and one decimal point with up to two decimals', () => {
    expect(formatAmountInput('$1,2a5.505')).toBe('125.50')
    expect(formatAmountInput('10.')).toBe('10.')
    expect(formatAmountInput('')).toBe('')
  })

  it('requires a service and a positive amount', () => {
    expect(paymentDetailsErrors(withDetails({}))).toEqual({
      serviceId: 'Select the service you are paying for',
      amount: 'Enter the amount to pay, for example 49.99',
    })
    expect(paymentDetailsErrors(withDetails({ serviceId: 'appointment-fee', amount: '0' })).amount).toBeTruthy()
    expect(paymentDetailsErrors(withDetails({ serviceId: 'appointment-fee', amount: '25' }))).toEqual({})
  })

  it('sums to the amount and names the service in the summary', () => {
    const order = withDetails({ serviceId: 'appointment-fee', amount: '25.5' })
    expect(getPaymentTotal(order)).toBe(25.5)
    expect(getPaymentSummaryTree(order)).toEqual([
      { id: 'payment', kind: 'order', label: 'Appointment Fee', price: '$25.50', children: [] },
    ])
  })
})
