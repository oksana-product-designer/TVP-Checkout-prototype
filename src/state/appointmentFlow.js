import appointmentForm from '../mocks/appointment-form.json'
import tvpLocations from '../mocks/tvp-locations.json'
import { formatMoney } from './totals.js'
import { parseDisplayDate, paymentErrors, validateField } from './validation.js'

// The appointment branch: three steps. Customers book a visit to a TVP office and pay the reservation fee.
export const APPOINTMENT_FLOW_STEPS = ['Your details', 'Review', 'Payment']

export const APPOINTMENT_STEP_TITLES = {
  1: appointmentForm.title,
  2: 'Review your appointment',
  3: 'Payment',
  placed: 'Your appointment has been scheduled',
}

// VIP offices first, then authorized locations, as on travelvisapro.com/appointment.
export const APPOINTMENT_OFFICES = [...tvpLocations.vipOffices, ...tvpLocations.authorizedLocations]

const NOT_PROVIDED = 'Not provided'

export function appointmentOfficeLabel(id) {
  return APPOINTMENT_OFFICES.find((office) => office.id === id)?.label || ''
}

export function appointmentHourLabel(id) {
  return appointmentForm.hours.find((hour) => hour.id === id)?.label || ''
}

function startOfToday() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

function text(value) {
  return String(value || '').trim()
}

export function appointmentDetailsErrors(order) {
  const details = order.appointmentDetails || {}
  const errors = {}
  if (!appointmentOfficeLabel(details.officeId)) errors.officeId = 'Select the office you want to visit'
  const date = parseDisplayDate(details.date)
  if (!text(details.date)) errors.date = 'Select an appointment date'
  else if (!date) errors.date = 'Enter a date as DD/MM/YYYY'
  else if (date < startOfToday()) errors.date = 'Select today or a later date'
  if (!appointmentHourLabel(details.hour)) errors.hour = 'Select an appointment time'
  if (!text(details.description)) errors.description = 'Tell us the reason for your visit'
  if (!details.feeAccepted) errors.feeAccepted = 'Accept the reservation fee to continue'
  return errors
}

export function isAppointmentStepValid(order, step) {
  if (step === 1) {
    const applicant = order.travelers[0]
    const fields = ['firstName', 'lastName', 'phone', 'email']
    if (fields.some((field) => validateField(field, applicant[field]))) return false
    if (!order.consents?.terms) return false
    return Object.keys(appointmentDetailsErrors(order)).length === 0
  }
  if (step === 2) return true
  if (step === 3) return Object.keys(paymentErrors(order)).length === 0
  return false
}

export function getAppointmentTotal() {
  return appointmentForm.fee
}

// One summary row: the reservation fee.
export function getAppointmentSummaryTree() {
  return [{
    id: 'appointment',
    kind: 'order',
    label: appointmentForm.labels.summaryRow,
    price: formatMoney(appointmentForm.fee),
    children: [],
  }]
}

export function getAppointmentReviewDetails(order) {
  const applicant = order.travelers[0]
  const details = order.appointmentDetails || {}
  const { labels } = appointmentForm
  const name = [text(applicant.firstName), text(applicant.lastName)].filter(Boolean).join(' ')
  return {
    applicant: [
      { label: 'Name', value: name || NOT_PROVIDED },
      { label: 'Phone', value: text(applicant.phone) || NOT_PROVIDED },
      { label: 'Email', value: text(applicant.email) || NOT_PROVIDED },
      { label: labels.company, value: text(applicant.company) || NOT_PROVIDED },
    ],
    appointment: [
      { label: labels.office, value: appointmentOfficeLabel(details.officeId) || NOT_PROVIDED },
      { label: labels.date, value: text(details.date) || NOT_PROVIDED },
      { label: labels.hour, value: appointmentHourLabel(details.hour) || NOT_PROVIDED },
      { label: labels.description, value: text(details.description) || NOT_PROVIDED },
      { label: 'Order ID', value: text(details.orderId) || NOT_PROVIDED },
      { label: labels.feeTitle, value: formatMoney(appointmentForm.fee) },
    ],
  }
}
