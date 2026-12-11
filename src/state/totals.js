import { selectionsOf, visaIdsOf } from './initialOrder.js'
import { deliveryRequired, returnShippingOptions, serviceRows } from './validation.js'
import addons from '../mocks/addons.json'
import corporateAccounts from '../mocks/corporate-accounts.json'
import legalization from '../mocks/legalization.json'
import passportServices from '../mocks/passport-services.json'
import processingSpeeds from '../mocks/processing-speeds.json'
import promoCodes from '../mocks/promo-codes.json'
import packages from '../mocks/packages.json'
import shippingMethods from '../mocks/shipping-methods.json'
import translation from '../mocks/translation.json'
import visaServices from '../mocks/visa-services.json'

export function pagesLabel(pages) {
  return pages === '1' ? '1 page' : `${pages} pages`
}

const passportById = Object.fromEntries(passportServices.map((service) => [service.id, service]))
const visaById = Object.fromEntries(visaServices.map((service) => [service.id, service]))
const passportCard = addons.find((item) => item.id === 'passport-card')
const arrivalCard = addons.find((item) => item.id === 'arrival-card')

function formatAmount(amount) {
  return Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function formatMoney(amount) {
  return `${amount < 0 ? '-' : ''}$${formatAmount(amount)}`
}

export function formatDiscount(amount) {
  return `-$${formatAmount(amount)}`
}

function labelFor(options, id) {
  return (options || []).find((item) => item.id === id)?.label
}

// Summary lines name what was chosen, joined with " - ". Parts not chosen yet are skipped.
function detailLabel(parts) {
  return parts.filter(Boolean).join(' - ')
}

// "Visa China - Tourist Regular - Multiple - 2 weeks": validity is left out.
export function visaLineLabel(visa, row) {
  return detailLabel([
    `Visa ${visa.label}`,
    labelFor(visa.visaTypes, row?.visaType),
    labelFor(visa.entries, row?.entries),
    labelFor(processingSpeeds, row?.processingSpeed),
  ])
}

export function getTravelerLines(traveler, order) {
  const lines = []
  const passportRows = order?.servicesByTraveler?.[traveler.id]?.passport || []

  traveler.passportServiceIds.forEach((serviceId) => {
    const service = passportById[serviceId]
    if (!service) return
    const row = passportRows.find((item) => item.serviceId === serviceId)
    const cardPrice = row?.passportCard && passportCard ? passportCard.price : 0

    const label = detailLabel([
      service.label,
      row?.pages ? `${row.pages} pages` : '',
      labelFor(processingSpeeds, row?.processingSpeed),
    ])

    if (cardPrice) {
      lines.push({
        id: service.id,
        label,
        amount: service.price + cardPrice,
        children: [
          { id: `${service.id}-service`, label: 'Passport service', amount: service.price },
          { id: `${service.id}-card`, label: 'Passport Card', amount: cardPrice },
        ],
      })
      return
    }

    lines.push({ id: service.id, label, amount: service.price })
  })

  const visaRows = order?.servicesByTraveler?.[traveler.id]?.visa || []
  visaIdsOf(traveler).forEach((serviceId) => {
    const visa = visaById[serviceId]
    if (!visa) return
    const row = visaRows.find((item) => item.serviceId === serviceId)
    const cardPrice = row?.arrivalCard && arrivalCard ? arrivalCard.price : 0
    const line = { id: `visa-${visa.id}`, label: visaLineLabel(visa, row), amount: visa.price + cardPrice }
    if (cardPrice) {
      line.children = [
        { id: `visa-${visa.id}-service`, label: 'Visa service', amount: visa.price },
        { id: `visa-${visa.id}-arrival-card`, label: 'Arrival Card', amount: cardPrice },
      ]
    }
    lines.push(line)
  })

  const legalizationRows = serviceRows(order, traveler).legalization
  selectionsOf(traveler)
    .filter((selection) => selection.kind === 'legalization' && selection.serviceId)
    .forEach((selection) => {
      const country = visaById[selection.serviceId]
      const row = legalizationRows.find((item) => item.selectionId === selection.id)
      const count = Number(row?.documents) || 1
      lines.push({
        id: `legalization-${selection.id}`,
        label: detailLabel([
          `Legalization ${country?.label || ''}`.trim(),
          count === 1 ? '1 document' : `${count} documents`,
          labelFor(processingSpeeds, row?.processingSpeed),
        ]),
        amount: count * legalization.pricePerDocument,
      })
    })

  const translationRows = serviceRows(order, traveler).translation
  selectionsOf(traveler)
    .filter((selection) => selection.kind === 'translation' && selection.serviceId)
    .forEach((selection) => {
      const language = translation.languages.find((item) => item.id === selection.serviceId)
      const row = translationRows.find((item) => item.selectionId === selection.id)
      const pages = row?.pages || '1'
      const base = language?.prices[pages] || 0
      const fee = row?.level === 'expedited' ? translation.expeditedFee : 0
      const line = {
        id: `translation-${selection.id}`,
        label: detailLabel([
          `Translation ${language?.label || ''}`.trim(),
          pagesLabel(pages),
          labelFor(translation.serviceLevels, row?.level || 'standard'),
        ]),
        amount: base + fee,
      }
      if (fee) {
        line.children = [
          { id: `translation-${selection.id}-pages`, label: `Translation (${pagesLabel(pages)})`, amount: base },
          { id: `translation-${selection.id}-expedited`, label: 'Expedited service', amount: fee },
        ]
      }
      lines.push(line)
    })

  return lines
}

export function getServiceSubtotal(order) {
  return order.travelers.reduce((sum, traveler) => {
    const lines = getTravelerLines(traveler, order)
    return sum + lines.reduce((lineSum, line) => lineSum + line.amount, 0)
  }, 0)
}

export function getPackageLine(order) {
  const pkg = packages.find((item) => item.id === order.vipPackageId)
  if (!pkg) return null
  // The label always names how many Applicants the package covers, even at $0.
  // Per-applicant packages (VIP Lite, VIP Concierge) are charged once for every Applicant;
  // the others (Executive Club) cover everyone for one price.
  const applicants = Math.max(1, order.travelers.length)
  const noun = applicants === 1 ? 'applicant' : 'applicants'
  return {
    id: `vip-${pkg.id}`,
    label: pkg.perApplicant
      ? `${pkg.name} × ${applicants} ${noun}`
      : `${pkg.name} · covers ${applicants} ${noun}`,
    amount: pkg.perApplicant ? pkg.price * applicants : pkg.price,
  }
}

export function getPromoDiscount(order) {
  if (!order.promo.appliedCode) return 0
  const promo = promoCodes.find((item) => item.code === order.promo.appliedCode)
  if (!promo || promo.type !== 'percent') return 0
  return getServiceSubtotal(order) * (promo.value / 100)
}

function shippingAmount(method, vipPackageId) {
  if (vipPackageId === 'concierge' && method.id === 'fedex-2nd-day') return 0
  if (vipPackageId === 'executive' && method.id === 'fedex-overnight') return 0
  return method.price
}

export function getShippingLines(order) {
  if (!deliveryRequired(order)) return []
  const delivery = order.delivery || {}
  const choices = [
    ['inboundShippingId', 'Ship to us'],
    ['returnShippingId', 'Ship back to you'],
  ]

  return choices.flatMap(([field, title]) => {
    const methods = field === 'inboundShippingId' ? shippingMethods.inbound : returnShippingOptions()
    const method = methods.find((item) => item.id === delivery[field])
    if (!method) return []
    return [{
      id: `shipping-${field}`,
      label: `${title} (${method.label})`,
      amount: shippingAmount(method, order.vipPackageId),
    }]
  })
}

function getOrderSubtotal(order) {
  const shipping = getShippingLines(order).reduce((sum, line) => sum + line.amount, 0)
  return getServiceSubtotal(order) + (getPackageLine(order)?.amount || 0) + shipping
}

export function getValidCorporateAccount(order) {
  if (!order.corporate?.hasAccount || order.corporate.status !== 'valid') return null
  const account = corporateAccounts.find((item) => item.accountNumber === order.corporate.accountNumber)
  return account?.valid ? account : null
}

export function getCorporateDiscountPercent(order) {
  return getValidCorporateAccount(order)?.discountPercent || 0
}

// Applies to the whole order: services, VIP package and shipping, before the promo code.
export function getCorporateDiscount(order) {
  return getOrderSubtotal(order) * (getCorporateDiscountPercent(order) / 100)
}

export function getOrderTotal(order) {
  return getOrderSubtotal(order) - getPromoDiscount(order) - getCorporateDiscount(order)
}

export function findPromo(code) {
  const normalized = String(code || '').trim().toLowerCase()
  return promoCodes.find((item) => item.code.toLowerCase() === normalized) || null
}
