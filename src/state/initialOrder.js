import { additionalServiceList } from './additionalServices.js'

export function createTraveler(id) {
  return {
    id,
    firstName: '',
    lastName: '',
    nationality: 'US',
    stateOfResidence: '',
    email: '',
    phone: '',
    company: '',
    serviceKind: 'passport',
    serviceSelections: [],
    passportServiceIds: [],
    visaServiceIds: [],
  }
}

export function selectionsOf(traveler) {
  if (Array.isArray(traveler.serviceSelections)) return traveler.serviceSelections
  const passport = (traveler.passportServiceIds || []).map((serviceId) => ({
    id: `passport-${serviceId}`,
    kind: 'passport',
    serviceId,
  }))
  const visa = visaIdsOf(traveler).map((serviceId) => ({
    id: `visa-${serviceId}`,
    kind: 'visa',
    serviceId,
  }))
  if (passport.length || visa.length) return [...passport, ...visa]
  return [{ id: 's1', kind: traveler.serviceKind || 'passport', serviceId: '' }]
}

export function nextSelectionId(selections) {
  const max = selections.reduce((highest, item) => {
    const number = Number(String(item.id).replace(/\D/g, ''))
    return Number.isFinite(number) ? Math.max(highest, number) : highest
  }, 0)
  return `s${max + 1}`
}

export function visaIdsOf(traveler) {
  if (Array.isArray(traveler.visaServiceIds)) return traveler.visaServiceIds
  return traveler.visaServiceId ? [traveler.visaServiceId] : []
}

export function emptyServices() {
  return {
    passport: [],
    visa: [],
    legalization: [],
    translation: [],
  }
}

// A Legalization box keeps its country on the selection (serviceId) and its other fields here,
// keyed by the selection, because two boxes may use the same country.
export function blankLegalization(selectionId) {
  return { selectionId, documents: '1', processingSpeed: '', description: '' }
}

// A Translation box keeps its language on the selection (serviceId) and its other fields here.
export function blankTranslation(selectionId) {
  return { selectionId, pages: '1', level: 'standard', description: '' }
}

export const initialOrder = {
  corporate: {
    hasAccount: false,
    accountNumber: '',
    status: 'idle',
    learnMore: false,
  },
  travelers: [createTraveler('t1')],
  // Step 1 consents. Terms & Conditions is required; SMS is optional.
  consents: {
    terms: false,
    sms: false,
  },
  trip: {
    passportBackDate: '',
  },
  servicesByTraveler: {
    t1: emptyServices(),
  },
  vipPackageId: '',
  additionalServices: Object.fromEntries(additionalServiceList.map((service) => [service.id, true])),
  note: '',
  // Payment flow: what the customer is paying for and how much.
  paymentDetails: {
    serviceId: '',
    description: '',
    orderId: '',
    amount: '',
  },
  // Appointment branch, step 1.
  appointmentDetails: {
    officeId: '',
    date: '',
    hour: '',
    description: '',
    orderId: '',
    feeAccepted: false,
  },
  delivery: {
    inboundShippingId: '',
    returnShippingId: '',
    dropOffLocationId: '',
    pickupLocationId: '',
    addressPrefilled: false,
    corporatePrefilled: '',
    address: {
      fullName: '',
      phone: '',
      company: '',
      street: '',
      city: '',
      state: '',
      country: 'US',
      zip: '',
    },
  },
  payment: {
    method: '',
    cardNumber: '',
    expiration: '',
    cvv: '',
  },
  promo: {
    code: '',
    appliedCode: null,
  },
}
