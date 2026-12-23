import { describe, expect, it } from 'vitest'
import { initialOrder } from './initialOrder.js'
import { getReviewDetails } from './reviewDetails.js'
import { SHOW_DELIVERY_ADDRESS } from './validation.js'

describe('review details', () => {
  it('reads the order into the review rows', () => {
    const order = structuredClone(initialOrder)
    const traveler = order.travelers[0]
    order.trip.passportBackDate = '01/12/2026'
    traveler.firstName = 'Cornelia'
    traveler.lastName = 'Kovalenko'
    traveler.stateOfResidence = 'CA'
    traveler.email = 'cornelia.kovalenko@example.com'
    traveler.phone = '(415) 555 01 99'
    traveler.serviceSelections = [
      { id: 's1', kind: 'passport', serviceId: 'renewal' },
      { id: 's2', kind: 'visa', serviceId: 'uganda' },
      { id: 's3', kind: 'legalization', serviceId: '' },
      { id: 's4', kind: 'translation', serviceId: 'arabic' },
    ]
    traveler.passportServiceIds = ['renewal']
    traveler.visaServiceIds = ['uganda']
    order.servicesByTraveler.t1 = {
      passport: [{ serviceId: 'renewal', pages: '28', processingSpeed: '2-weeks', passportCard: true }],
      visa: [{
        serviceId: 'uganda',
        visaType: 'tourist',
        processingSpeed: '2-weeks',
        entries: 'single',
        validityPeriod: '3-months',
      }],
    }
    order.delivery.inboundShippingId = 'fedex-2nd-day'
    order.delivery.returnShippingId = 'fedex-2nd-day'
    order.delivery.address = {
      fullName: 'Cornelia Kovalenko',
      company: '',
      phone: '',
      street: '350 Mission Street',
      city: 'San Francisco',
      state: 'CA',
      zip: '94105',
    }

    const details = getReviewDetails(order)

    expect(details.trip).toEqual([
      { label: 'Documents back by', value: '01/12/2026' },
      { label: 'Corporate account', value: 'No' },
    ])
    expect(details.applicants[0]).toMatchObject({
      title: 'Applicant 1 · Cornelia Kovalenko',
      rows: [
        { label: 'Residence', value: 'United States of America, California' },
        { label: 'Contact', value: 'cornelia.kovalenko@example.com · (415) 555 01 99' },
      ],
    })
    expect(details.services[0].rows).toEqual([
      { label: 'Passport renewal', value: '2 weeks · Passport Card added' },
      { label: 'Visa Uganda', value: 'Tourist · Single entry · 3 months · 2 weeks' },
      { label: 'Legalization', value: '1 document' },
      { label: 'Translation Arabic', value: '1 page · Standard · 5-6 days' },
    ])
    expect(details.vip[0]).toEqual({ label: 'Package', value: 'No package' })
    expect(details.vip).toHaveLength(1)
    expect(details.delivery.skipped).toBe(false)
    expect(details.delivery.rows).toEqual([
      { label: 'How will you deliver your documents?', value: 'Fedex 2nd Day Shipping ($24)' },
      { label: 'How should we return them?', value: 'FedEx 2nd Day Shipping ($24)' },
      ...(SHOW_DELIVERY_ADDRESS ? [{
        label: 'Address',
        value: 'Cornelia Kovalenko, 350 Mission Street, San Francisco, CA 94105, United States',
      }] : []),
      {
        label: 'Digital delivery',
        value: 'Your digital services (Visa) will also be emailed to cornelia.kovalenko@example.com as a PDF.',
      },
    ])
  })

  it('shows the chosen TVP offices instead of an address', () => {
    const order = structuredClone(initialOrder)
    const traveler = order.travelers[0]
    traveler.serviceSelections = [{ id: 's1', kind: 'passport', serviceId: 'renewal' }]
    traveler.passportServiceIds = ['renewal']
    order.servicesByTraveler.t1.passport = [{ serviceId: 'renewal', pages: '28', processingSpeed: '2-weeks' }]
    order.delivery.inboundShippingId = 'vip-office'
    order.delivery.returnShippingId = 'return-vip-office'

    order.delivery.dropOffLocationId = 'vip-atlanta-ga-3133-maple-dr-ste-240'

    const details = getReviewDetails(order)

    expect(details.delivery.rows).toEqual([
      { label: 'How will you deliver your documents?', value: 'Personal Delivery To TVP VIP Office' },
      { label: 'Drop-off location', value: 'Atlanta, GA (3133 Maple Dr., Ste. 240)' },
      { label: 'How should we return them?', value: 'Personal Pickup From TVP VIP Office' },
      { label: 'Pickup location', value: 'Not provided' },
    ])
  })

  it('shows the digital message for a digital-only order, plus the return when printed documents are shipped', () => {
    const order = structuredClone(initialOrder)
    const traveler = order.travelers[0]
    traveler.serviceSelections = [{ id: 's1', kind: 'visa', serviceId: 'uganda' }]
    traveler.visaServiceIds = ['uganda']
    order.servicesByTraveler.t1.visa = [{
      serviceId: 'uganda',
      visaType: 'tourist',
      processingSpeed: '2-weeks',
      entries: 'single',
      validityPeriod: '3-months',
    }]

    const details = getReviewDetails(order)

    expect(details.delivery.skipped).toBe(true)
    const message = "Delivered digitally: we'll email your documents to you as a PDF. No shipping needed. Free"
    expect(details.delivery.message).toBe(message)
    expect(details.delivery.rows).toEqual([])

    order.delivery.printedCopies = true
    order.delivery.returnShippingId = 'fedex-2nd-day'
    expect(getReviewDetails(order).delivery.rows).toEqual([
      { label: 'Digital delivery', value: message },
      { label: 'How should we return them?', value: 'FedEx 2nd Day Shipping ($24)' },
    ])
  })
})