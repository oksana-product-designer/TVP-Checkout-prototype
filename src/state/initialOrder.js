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
    serviceKind: 'passport',
    serviceSelections: [],
    // null until the user opens or closes the list with the More/Less services chip.
    showMoreServices: null,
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
  // SMS (optional) is in Contact info on Step 1; Terms & Conditions (required) is on Payment.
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
  // Package for the applicants Executive Club does not cover; only counts while there are any.
  vipRemainingPackageId: 'lite',
  additionalServices: Object.fromEntries(additionalServiceList.map((service) => [service.id, true])),
  note: '',
  delivery: {
    // Digital-only orders: the customer also wants printed documents shipped.
    printedCopies: false,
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
