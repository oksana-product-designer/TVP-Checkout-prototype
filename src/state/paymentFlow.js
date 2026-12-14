import paymentForm from '../mocks/payment-form.json'
import { formatMoney } from './totals.js'
import { paymentErrors, validateField } from './validation.js'

// The payment branch: three steps instead of six. Services, VIP Services and Delivery are not part of it.
export const PAYMENT_FLOW_STEPS = ['Your details', 'Review', 'Payment']

export const PAYMENT_STEP_TITLES = {
  1: paymentForm.title,
  2: 'Review your payment',
  3: 'Payment',
  placed: 'Your payment has been received',
}

const NOT_PROVIDED = 'Not provided'
const AMOUNT = /^\d+(\.\d{1,2})?$/

export function paymentServiceLabel(id) {
  return paymentForm.services.find((service) => service.id === id)?.label || ''
}

// Keeps digits and one decimal point, with at most two decimals.
export function formatAmountInput(value) {
  const cleaned = String(value || '').replace(/[^\d.]/g, '')
  const [whole, ...rest] = cleaned.split('.')
  if (!rest.length) return whole
  return `${whole}.${rest.join('').slice(0, 2)}`
}

export function getPaymentAmount(order) {
  const amount = String(order.paymentDetails?.amount || '')
  return AMOUNT.test(amount) ? Number(amount) : 0
}

export function paymentDetailsErrors(order) {
  const details = order.paymentDetails || {}
  const errors = {}
  if (!paymentServiceLabel(details.serviceId)) errors.serviceId = 'Select the service you are paying for'
  const amount = String(details.amount || '')
  if (!AMOUNT.test(amount) || Number(amount) <= 0) errors.amount = 'Enter the amount to pay, for example 49.99'
  return errors
}

export function isPaymentStepValid(order, step) {
  if (step === 1) {
    const applicant = order.travelers[0]
    const fields = ['firstName', 'lastName', 'phone', 'email']
    if (fields.some((field) => validateField(field, applicant[field]))) return false
    if (!order.consents?.terms) return false
    return Object.keys(paymentDetailsErrors(order)).length === 0
  }
  if (step === 2) return true
  if (step === 3) return Object.keys(paymentErrors(order)).length === 0
  return false
}

export function getPaymentTotal(order) {
  return getPaymentAmount(order)
}

// One summary row: the service being paid for and the amount.
export function getPaymentSummaryTree(order) {
  const label = paymentServiceLabel(order.paymentDetails?.serviceId) || 'Payment'
  return [{
    id: 'payment',
    kind: 'order',
    label,
    price: formatMoney(getPaymentAmount(order)),
    children: [],
  }]
}

function text(value) {
  return String(value || '').trim()
}

export function getPaymentReviewDetails(order) {
  const applicant = order.travelers[0]
  const details = order.paymentDetails || {}
  const name = [text(applicant.firstName), text(applicant.lastName)].filter(Boolean).join(' ')
  return {
    applicant: [
      { label: 'Name', value: name || NOT_PROVIDED },
      { label: 'Phone', value: text(applicant.phone) || NOT_PROVIDED },
      { label: 'Email', value: text(applicant.email) || NOT_PROVIDED },
      { label: paymentForm.labels.company, value: text(applicant.company) || NOT_PROVIDED },
    ],
    payment: [
      { label: paymentForm.labels.service, value: paymentServiceLabel(details.serviceId) || NOT_PROVIDED },
      { label: paymentForm.labels.description, value: text(details.description) || NOT_PROVIDED },
      { label: 'Order ID', value: text(details.orderId) || NOT_PROVIDED },
      { label: paymentForm.labels.amount, value: formatMoney(getPaymentAmount(order)) },
    ],
  }
}
