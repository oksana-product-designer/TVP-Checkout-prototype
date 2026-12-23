import { describe, expect, it } from 'vitest'
import { initialOrder } from './initialOrder.js'
import { getSummaryTree } from './summary.js'
import { getOrderTotal, getTravelerLines } from './totals.js'

function orderWith(corporate) {
  const order = structuredClone(initialOrder)
  order.delivery.inboundShippingId = 'fedex-2nd-day'
  order.delivery.returnShippingId = 'fedex-overnight'
  order.corporate = { ...order.corporate, ...corporate }
  return order
}

describe('corporate account discount', () => {
  it('takes 20% off the whole order at once when the account is validated', () => {
    const order = orderWith({ hasAccount: true, accountNumber: '123456789', status: 'valid' })

    expect(getOrderTotal(order)).toBeCloseTo(58.4)
    const row = getSummaryTree(order).find((item) => item.id === 'corporate-discount')
    expect(row).toMatchObject({ label: 'Corporate account (20% off)', price: '-$14.60' })
  })

  it('gives no discount before validation or when the account is switched off', () => {
    const idle = orderWith({ hasAccount: true, accountNumber: '123456789', status: 'idle' })
    const off = orderWith({ hasAccount: false, accountNumber: '123456789', status: 'valid' })

    expect(getOrderTotal(idle)).toBe(73)
    expect(getOrderTotal(off)).toBe(73)
    expect(getSummaryTree(idle).some((item) => item.id === 'corporate-discount')).toBe(false)
  })
})

describe('promo discount row', () => {
  it('follows the corporate discount row in the summary', () => {
    const order = orderWith({ hasAccount: true, accountNumber: '123456789', status: 'valid' })
    order.promo = { code: 'test0', appliedCode: 'test0' }

    const ids = getSummaryTree(order).map((item) => item.id)
    expect(ids.slice(-2)).toEqual(['corporate-discount', 'promo-discount'])
    expect(getSummaryTree(order).at(-1).label).toBe('Promo test0 (10% off)')
  })
})


describe('VIP package pricing', () => {
  function withPackage(id, applicants) {
    const order = structuredClone(initialOrder)
    order.travelers = Array.from({ length: applicants }, (_, i) => ({ ...order.travelers[0], id: `t${i + 1}` }))
    order.vipPackageId = id
    return getSummaryTree(order).find((item) => item.id === `vip-${id}`)
  }

  it('charges VIP Concierge once per Applicant', () => {
    expect(withPackage('concierge', 1)).toMatchObject({ label: 'VIP Concierge × 1 applicant', price: '$299.00' })
    expect(withPackage('concierge', 2)).toMatchObject({ label: 'VIP Concierge × 2 applicants', price: '$598.00' })
    expect(withPackage('concierge', 3)).toMatchObject({ label: 'VIP Concierge × 3 applicants', price: '$897.00' })
  })

  it('shows the VIP Lite applicant count at $0', () => {
    expect(withPackage('lite', 1)).toMatchObject({ label: 'VIP Lite × 1 applicant', price: '$0.00' })
    expect(withPackage('lite', 2)).toMatchObject({ label: 'VIP Lite × 2 applicants', price: '$0.00' })
    expect(withPackage('lite', 3)).toMatchObject({ label: 'VIP Lite × 3 applicants', price: '$0.00' })
  })

  it('charges Executive Club once and gives the applicants after the second their own package', () => {
    function vipRows(applicants, remainingId) {
      const order = structuredClone(initialOrder)
      order.travelers = Array.from({ length: applicants }, (_, i) => ({ ...order.travelers[0], id: `t${i + 1}` }))
      order.vipPackageId = 'executive'
      if (remainingId) order.vipRemainingPackageId = remainingId
      const rows = getSummaryTree(order).filter((item) => item.kind === 'order')
      return [...rows.map((row) => `${row.label} ${row.price}`), getOrderTotal(order)]
    }

    expect(vipRows(1)).toEqual(['Executive Club · 1 applicant $499.00', 499])
    expect(vipRows(2, 'concierge')).toEqual(['Executive Club · 2 applicants $499.00', 499])
    expect(vipRows(3)).toEqual(['Executive Club · 2 applicants $499.00', 'VIP Lite × 1 applicant $0.00', 499])
    expect(vipRows(4, 'concierge')).toEqual(['Executive Club · 2 applicants $499.00', 'VIP Concierge × 2 applicants $598.00', 1097])
  })
})

describe('visa summary line', () => {
  it('names the country, type, entries and speed, without validity', () => {
    const order = structuredClone(initialOrder)
    const traveler = order.travelers[0]
    traveler.serviceSelections = [{ id: 's1', kind: 'visa', serviceId: 'china' }]
    traveler.visaServiceIds = ['china']
    order.servicesByTraveler.t1.visa = [{
      serviceId: 'china',
      visaType: 'tourist-regular',
      entries: 'multiple',
      processingSpeed: '2-weeks',
      validityPeriod: '3-months',
    }]

    const [line] = getTravelerLines(traveler, order)
    expect(line.label).toBe('Visa China - Tourist Regular - Multiple - 2 weeks')
  })

  it('shows only the country until details are chosen', () => {
    const order = structuredClone(initialOrder)
    const traveler = order.travelers[0]
    traveler.visaServiceIds = ['china']
    order.servicesByTraveler.t1.visa = [{ serviceId: 'china', visaType: '', entries: '', processingSpeed: '', validityPeriod: '' }]

    expect(getTravelerLines(traveler, order)[0].label).toBe('Visa China')
  })
})

describe('service summary lines', () => {
  it('names the chosen options for passport, legalization and translation', () => {
    const order = structuredClone(initialOrder)
    const traveler = order.travelers[0]
    traveler.serviceSelections = [
      { id: 's1', kind: 'passport', serviceId: 'renewal' },
      { id: 's2', kind: 'legalization', serviceId: 'china' },
      { id: 's3', kind: 'translation', serviceId: 'french' },
    ]
    traveler.passportServiceIds = ['renewal']
    order.servicesByTraveler.t1 = {
      passport: [{ serviceId: 'renewal', pages: '52', processingSpeed: '1-week', passportCard: false }],
      visa: [],
      legalization: [{ selectionId: 's2', documents: '3', processingSpeed: '2-weeks', description: '' }],
      translation: [{ selectionId: 's3', pages: '2-3', level: 'expedited', description: '' }],
    }

    expect(getTravelerLines(traveler, order).map((line) => line.label)).toEqual([
      'Passport renewal - 52 pages - 1 week',
      'Legalization China - 3 documents - 2 weeks',
      'Translation French - 2-3 pages - Expedited',
    ])
  })
})

describe('Medical exam and FBI background check', () => {
  it('adds a line for each, and none for a country without an online price', () => {
    const order = structuredClone(initialOrder)
    const traveler = order.travelers[0]
    traveler.serviceSelections = [
      { id: 's1', kind: 'medical-exam', serviceId: 'spain' },
      { id: 's2', kind: 'fbi-check', serviceId: '' },
    ]
    expect(getTravelerLines(traveler, order).map((line) => [line.label, line.amount])).toEqual([
      ['Medical exam Spain - Standard - 1 week', 1100],
      ['FBI background check - Expedited', 99],
    ])

    traveler.serviceSelections = [{ id: 's1', kind: 'medical-exam', serviceId: 'china' }]
    expect(getTravelerLines(traveler, order)).toEqual([])
  })
})

describe('Arrival Card add-on', () => {
  it('adds $30 to the visa and splits the line', () => {
    const order = structuredClone(initialOrder)
    const traveler = order.travelers[0]
    traveler.serviceSelections = [{ id: 's1', kind: 'visa', serviceId: 'china' }]
    traveler.visaServiceIds = ['china']
    order.servicesByTraveler.t1.visa = [{
      serviceId: 'china', visaType: '', entries: '', processingSpeed: '', validityPeriod: '', arrivalCard: true,
    }]

    const [line] = getTravelerLines(traveler, order)
    expect(line.amount).toBe(229 + 30)
    expect(line.children.map((child) => [child.label, child.amount])).toEqual([
      ['Visa service', 229],
      ['Arrival Card', 30],
    ])
  })
})
