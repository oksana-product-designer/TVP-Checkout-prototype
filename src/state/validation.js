import medicalExam from '../mocks/medical-exam.json'
import packages from '../mocks/packages.json'
import shippingMethods from '../mocks/shipping-methods.json'
import states from '../mocks/states.json'
import tvpLocations from '../mocks/tvp-locations.json'
import { SERVICE_CHOICES } from '../steps/service/serviceChoices.js'
import { blankLegalization, blankTranslation, selectionsOf, visaIdsOf } from './initialOrder.js'

const EMAIL = /^[^\s@]+@[^\s@]+$/
const PHONE = /^\(\d{3}\) \d{3} \d{2} \d{2}$/

const MESSAGES = {
  firstName: 'Enter your first name',
  lastName: 'Enter your last name',
  nationality: 'Select your nationality',
  stateOfResidence: 'Select your state of residence',
  email: 'Enter an email address like name@example.com',
  phone: 'Enter a 10-digit US phone number.',
}

const ZIP = /^\d{5}$/
const LATIN_WORD = /^[A-Za-z]+$/

export function validateFullName(value) {
  const text = String(value || '').trim()
  if (!text) return 'Enter your full name'
  const words = text.split(/\s+/)
  if (words.length < 2 || words.some((word) => !LATIN_WORD.test(word))) {
    return 'Enter a first and last name using letters only'
  }
  return null
}

export function formatZip(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 5)
}

export function formatPhone(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 10)
  const area = digits.slice(0, 3)
  const prefix = digits.slice(3, 6)
  const left = digits.slice(6, 8)
  const right = digits.slice(8, 10)

  if (!digits) return ''
  if (digits.length <= 3) return `(${area}`
  if (digits.length <= 6) return `(${area}) ${prefix}`
  if (digits.length <= 8) return `(${area}) ${prefix} ${left}`
  return `(${area}) ${prefix} ${left} ${right}`
}

const TRAVELER_FIELDS = Object.keys(MESSAGES)

// Phone and email of Applicant 1, shown in Step 1's Contact info card. The SMS opt-in stays hidden.
export const SHOW_APPLICANT_CONTACT = true

export function formatDisplayDate(date) {
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${date.getFullYear()}`
}

export function parseDisplayDate(value) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(value || '').trim())
  if (!match) return null

  const day = Number(match[1])
  const month = Number(match[2])
  const year = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null
  }
  return date
}

function startOfToday() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

function isUsableDate(value) {
  const date = parseDisplayDate(value)
  return Boolean(date) && date >= startOfToday()
}

export function validatePassportBackDate(value) {
  return isUsableDate(value) ? null : 'Select the date you need your documents back'
}

export const DEFAULT_PASSPORT_PAGES = '28'

function withDefaultPages(row) {
  return row.pages ? row : { ...row, pages: DEFAULT_PASSPORT_PAGES }
}

export function serviceRows(order, traveler) {
  const stored = order.servicesByTraveler?.[traveler.id] || {}
  const passportStored = Array.isArray(stored.passport) ? stored.passport : []
  const visaStored = Array.isArray(stored.visa) ? stored.visa : []
  const legalizationStored = Array.isArray(stored.legalization) ? stored.legalization : []
  const translationStored = Array.isArray(stored.translation) ? stored.translation : []

  return {
    passport: (traveler.passportServiceIds || []).map((serviceId) => withDefaultPages(
      passportStored.find((item) => item.serviceId === serviceId) || {
        serviceId,
        pages: DEFAULT_PASSPORT_PAGES,
        processingSpeed: '',
        passportCard: false,
      },
    )),
    visa: visaIdsOf(traveler).map((serviceId) => (
      visaStored.find((item) => item.serviceId === serviceId) || {
        serviceId,
        visaType: '',
        processingSpeed: '',
        entries: '',
        validityPeriod: '',
        arrivalCard: false,
      }
    )),
    legalization: selectionsOf(traveler)
      .filter((selection) => selection.kind === 'legalization')
      .map((selection) => (
        legalizationStored.find((item) => item.selectionId === selection.id) || blankLegalization(selection.id)
      )),
    translation: selectionsOf(traveler)
      .filter((selection) => selection.kind === 'translation')
      .map((selection) => (
        translationStored.find((item) => item.selectionId === selection.id) || blankTranslation(selection.id)
      )),
  }
}

export function translationFieldError(selection, row, field) {
  if (field === 'language') return selection?.serviceId ? null : 'Select a language'
  if (field === 'pages') return row?.pages ? null : 'Select the number of pages'
  return null
}

export function medicalExamCountryError(selection) {
  if (!selection?.serviceId) return 'Select a country'
  return medicalExam.servicesByCountry[selection.serviceId] ? null : medicalExam.unavailableNote
}

// Not used now: only ApplicantAddressFields.jsx, which no service shows, needs these two.
// The state starts as the state of residence from Step 1, until another one is picked.
export function applicantAddressOf(traveler) {
  const address = traveler.address || {}
  return {
    street: address.street || '',
    street2: address.street2 || '',
    city: address.city || '',
    state: address.state || traveler.stateOfResidence || '',
    zip: address.zip || '',
  }
}

export function applicantAddressErrors(traveler) {
  const address = applicantAddressOf(traveler)
  const errors = {}
  if (!address.street.trim()) errors.street = 'Enter your street address'
  if (!address.city.trim()) errors.city = 'Enter your city'
  if (!states.some((item) => item.id === address.state)) errors.state = 'Select a state'
  if (!ZIP.test(address.zip)) errors.zip = 'Enter a valid ZIP code'
  return errors
}

export function legalizationFieldError(selection, row, field) {
  if (field === 'country') return selection?.serviceId ? null : 'Select a country'
  if (field === 'documents') return row?.documents ? null : 'Select the number of documents'
  if (field === 'processingSpeed') return row?.processingSpeed ? null : 'Select processing speed'
  return null
}

export function passportFieldError(row, field) {
  if (field === 'pages') return row?.pages ? null : 'Select the number of pages'
  if (field === 'processingSpeed') return row?.processingSpeed ? null : 'Select processing speed'
  return null
}

export function visaFieldError(row, field) {
  if (field === 'visaType') return row?.visaType ? null : 'Select a visa type'
  if (field === 'processingSpeed') return row?.processingSpeed ? null : 'Select processing speed'
  if (field === 'entries') return row?.entries ? null : 'Select the number of entries'
  if (field === 'validityPeriod') return row?.validityPeriod ? null : 'Select a validity period'
  return null
}

export function travelerServiceErrorCount(order, traveler) {
  const selections = selectionsOf(traveler)
  const rows = serviceRows(order, traveler)
  let count = selections.length ? 0 : 1

  selections.forEach((selection) => {
    if (selection.kind === 'legalization') {
      const row = rows.legalization.find((item) => item.selectionId === selection.id)
      ;['country', 'documents', 'processingSpeed'].forEach((field) => {
        if (legalizationFieldError(selection, row, field)) count += 1
      })
      return
    }
    if (selection.kind === 'translation') {
      const row = rows.translation.find((item) => item.selectionId === selection.id)
      ;['language', 'pages'].forEach((field) => {
        if (translationFieldError(selection, row, field)) count += 1
      })
      return
    }
    if (selection.kind === 'medical-exam') {
      if (medicalExamCountryError(selection)) count += 1
      return
    }
    if (selection.kind !== 'passport' && selection.kind !== 'visa') return
    if (!selection.serviceId) {
      count += 1
      return
    }
    const row = rows[selection.kind]?.find((item) => item.serviceId === selection.serviceId)
    if (selection.kind === 'passport') {
      if (passportFieldError(row, 'pages')) count += 1
      if (passportFieldError(row, 'processingSpeed')) count += 1
      return
    }
    if (visaFieldError(row, 'visaType')) count += 1
    if (visaFieldError(row, 'processingSpeed')) count += 1
    if (visaFieldError(row, 'entries')) count += 1
    if (visaFieldError(row, 'validityPeriod')) count += 1
  })

  return count
}

export function validateField(field, value) {
  if (field === 'firstName' || field === 'lastName') {
    return String(value || '').trim() ? null : MESSAGES[field]
  }

  if (field === 'email') {
    return EMAIL.test(String(value || '').trim()) ? null : MESSAGES.email
  }

  if (field === 'phone') {
    return PHONE.test(String(value || '')) ? null : MESSAGES.phone
  }

  if (field === 'nationality' || field === 'stateOfResidence') {
    return value ? null : MESSAGES[field]
  }

  return null
}

const ADDRESS_METHOD_IDS = new Set(
  [...shippingMethods.inbound, ...shippingMethods.return]
    .filter((method) => method.needsAddress)
    .map((method) => method.id),
)

const OWN_SHIPPING_ID = 'ship-on-my-own'
const PICKUP_RETURN_IDS = new Set(['return-vip-office', 'return-authorized-location'])

// The Delivery address form is hidden for now. Set to true to show it again with its earlier rules.
export const SHOW_DELIVERY_ADDRESS = false

// Every return method is offered, FedEx included, even while the Delivery address form is hidden.
// Methods marked "hidden" in shipping-methods.json (FedEx Saturday Priority Overnight) are left out of
// the checkout on purpose: kept in the data so they can come back by removing the flag.
export function returnShippingOptions() {
  return shippingMethods.return.filter((method) => !method.hidden)
}

// A leg that uses a TVP office asks which one: VIP offices or authorized locations.
const LOCATIONS_BY_METHOD = {
  'vip-office': tvpLocations.vipOffices,
  'authorized-location': tvpLocations.authorizedLocations,
  'return-vip-office': tvpLocations.vipOffices,
  'return-authorized-location': tvpLocations.authorizedLocations,
}

export function dropOffLocations(delivery = {}) {
  return LOCATIONS_BY_METHOD[delivery.inboundShippingId] || null
}

export function pickupLocations(delivery = {}) {
  return LOCATIONS_BY_METHOD[delivery.returnShippingId] || null
}

export function locationLabel(id) {
  return [...tvpLocations.vipOffices, ...tvpLocations.authorizedLocations]
    .find((item) => item.id === id)?.label || ''
}

// The address is shown once either leg is FedEx, shipping on your own, or an authorized location.
// Shipping on your own plus a pickup from a TVP office or authorized location does not need one.
// `showAddress` defaults to the flag; tests pass true to keep the hidden rules covered.
export function addressRequired(delivery = {}, showAddress = SHOW_DELIVERY_ADDRESS) {
  if (!showAddress) return false
  if (
    delivery.inboundShippingId === OWN_SHIPPING_ID
    && PICKUP_RETURN_IDS.has(delivery.returnShippingId)
  ) {
    return false
  }
  return [delivery.inboundShippingId, delivery.returnShippingId].some((id) => ADDRESS_METHOD_IDS.has(id))
}

export function deliveryErrors(order) {
  const digitalOnly = isDigitalOnly(order)
  if (digitalOnly && !order.delivery?.printedCopies) return {}
  const delivery = activeDelivery(order)
  const address = delivery.address || {}
  const errors = {}

  if (!digitalOnly && !shippingMethods.inbound.some((item) => item.id === delivery.inboundShippingId)) {
    errors.inboundShippingId = 'Select how to ship this to us'
  }
  if (!returnShippingOptions().some((item) => item.id === delivery.returnShippingId)) {
    errors.returnShippingId = 'Select how to ship this back to you'
  }
  const dropOff = dropOffLocations(delivery)
  if (dropOff && !dropOff.some((item) => item.id === delivery.dropOffLocationId)) {
    errors.dropOffLocationId = 'Select a drop-off location'
  }
  const pickup = pickupLocations(delivery)
  if (pickup && !pickup.some((item) => item.id === delivery.pickupLocationId)) {
    errors.pickupLocationId = 'Select a pickup location'
  }
  if (!addressRequired(delivery)) return errors
  const nameMessage = validateFullName(address.fullName)
  if (nameMessage) errors.fullName = nameMessage
  const phoneMessage = validateField('phone', address.phone)
  if (phoneMessage) errors.phone = phoneMessage
  if (!String(address.street || '').trim()) errors.street = 'Enter your street address'
  if (!String(address.city || '').trim()) errors.city = 'Enter your city'
  if (!states.some((item) => item.id === address.state)) errors.state = 'Select a state'
  if (!ZIP.test(String(address.zip || '').trim())) errors.zip = 'Enter a valid ZIP code'

  return errors
}

export function isTravelerValid(traveler, { contact = true } = {}) {
  return TRAVELER_FIELDS.every((field) => {
    if (!contact && (field === 'email' || field === 'phone')) return true
    return !validateField(field, traveler[field])
  })
}

// The digital services in the order, named once each: ["Visa", "FBI background check"].
export function digitalServiceLabels(order) {
  const kinds = chosenKinds(order)
  return SERVICE_CHOICES.filter((choice) => choice.digital && kinds.has(choice.kind)).map((choice) => choice.label)
}

function chosenKinds(order) {
  return new Set((order.travelers || []).flatMap((traveler) => selectionsOf(traveler).map((item) => item.kind)))
}

// Every chosen service is digital, so nothing has to be shipped. False while no service is chosen.
export function isDigitalOnly(order) {
  const kinds = chosenKinds(order)
  return kinds.size > 0 && SERVICE_CHOICES.every((choice) => choice.digital || !kinds.has(choice.kind))
}

// The shipping choices that count for this order. A digital-only order never sends documents to TVP,
// and only has a return when the customer asked for printed documents. Choices that do not count
// stay stored on the order, so they come back when the services or the checkbox change.
export function activeDelivery(order) {
  const delivery = order.delivery || {}
  if (!isDigitalOnly(order)) return delivery
  const none = { inboundShippingId: '', dropOffLocationId: '' }
  if (delivery.printedCopies) return { ...delivery, ...none }
  return { ...delivery, ...none, returnShippingId: '', pickupLocationId: '' }
}

// The email from Step 1, or '' while it is missing or not valid.
export function digitalDeliveryEmail(order) {
  const email = String(order.travelers?.[0]?.email || '').trim()
  return validateField('email', email) ? '' : email
}

export function digitalDeliveryText(order) {
  const email = digitalDeliveryEmail(order)
  return `we'll email your documents to ${email || 'you'} as a PDF. No shipping needed.`
}

// Orders with both kinds: "Your digital services (Visa) will also be emailed to you as a PDF."
export function mixedDeliveryText(order) {
  const labels = digitalServiceLabels(order)
  if (!labels.length || isDigitalOnly(order)) return ''
  const names = labels.length > 1 ? `${labels.slice(0, -1).join(', ')} and ${labels.at(-1)}` : labels[0]
  return `Your digital services (${names}) will also be emailed to ${digitalDeliveryEmail(order) || 'you'} as a PDF.`
}

export function isStepValid(order, step = 1) {
  if (step === 1) {
    if (order.corporate.hasAccount && order.corporate.status !== 'valid') return false
    if (validatePassportBackDate(order.trip?.passportBackDate)) return false
    return order.travelers.every((traveler, index) => isTravelerValid(traveler, { contact: SHOW_APPLICANT_CONTACT && index === 0 }))
  }

  if (step === 2) {
    return order.travelers.every((traveler) => travelerServiceErrorCount(order, traveler) === 0)
  }

  if (step === 3) return !order.vipPackageId || packages.some((item) => item.id === order.vipPackageId)

  if (step === 4) return Object.keys(deliveryErrors(order)).length === 0

  if (step === 5) return true

  if (step === 6) return Boolean(order.consents?.terms) && Object.keys(paymentErrors(order)).length === 0

  return false
}

const EXPIRATION = /^(0[1-9]|1[0-2])\/(\d{2})$/
const CVV = /^\d{3}$/

function passesLuhn(digits) {
  let sum = 0
  let doubleDigit = false
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index])
    if (doubleDigit) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    doubleDigit = !doubleDigit
  }
  return sum % 10 === 0
}

export function formatCardNumber(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(.{4})/g, '$1 ').trim()
}

export function formatExpiration(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 4)
  if (digits.length < 3) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function formatCvv(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 3)
}

function expirationError(value) {
  const match = EXPIRATION.exec(String(value || ''))
  if (!match) return 'Enter a date in the format MM/YY'
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  const now = new Date()
  const entered = year * 12 + month
  const current = now.getFullYear() * 12 + now.getMonth() + 1
  if (entered < current) return 'Enter a valid expiration date'
  return ''
}

export function paymentErrors(order) {
  const payment = order.payment || {}
  if (!payment.method) return { method: 'Choose a way to pay' }
  if (payment.method !== 'card') return {}
  const errors = {}
  const digits = String(payment.cardNumber || '').replace(/\D/g, '')
  if (digits.length !== 16 || !passesLuhn(digits)) {
    errors.cardNumber = 'Enter a valid card number'
  }
  const expirationMessage = expirationError(payment.expiration)
  if (expirationMessage) errors.expiration = expirationMessage
  if (!CVV.test(String(payment.cvv || ''))) {
    errors.cvv = 'Enter a 3-digit CVV'
  }
  return errors
}
