import fbiCheck from '../mocks/fbi-check.json'
import medicalExam from '../mocks/medical-exam.json'
import nationalities from '../mocks/nationalities.json'
import packages from '../mocks/packages.json'
import passportServices from '../mocks/passport-services.json'
import processingSpeeds from '../mocks/processing-speeds.json'
import shippingMethods from '../mocks/shipping-methods.json'
import states from '../mocks/states.json'
import translation from '../mocks/translation.json'
import visaServices from '../mocks/visa-services.json'
import { SERVICE_CHOICES, selectionsInChoiceOrder } from '../steps/service/serviceChoices.js'
import { selectionsOf } from './initialOrder.js'
import { getPackageLines, pagesLabel } from './totals.js'
import {
  SHOW_APPLICANT_CONTACT,
  SHOW_DELIVERY_ADDRESS,
  activeDelivery,
  digitalDeliveryText,
  dropOffLocations,
  isDigitalOnly,
  locationLabel,
  mixedDeliveryText,
  pickupLocations,
  returnShippingOptions,
  serviceRows,
} from './validation.js'

const NOT_PROVIDED = 'Not provided'

function text(value) {
  return String(value || '').trim()
}

function labelOf(list, id) {
  return list.find((item) => item.id === id)?.label || ''
}

function joinParts(parts) {
  const filled = parts.map(text).filter(Boolean)
  return filled.length ? filled.join(' · ') : NOT_PROVIDED
}

function applicantTitle(traveler, index) {
  const name = [traveler.firstName, traveler.lastName].map(text).filter(Boolean).join(' ')
  const title = `Applicant ${index + 1}`
  return name ? `${title} · ${name}` : title
}

function residenceValue(traveler) {
  const value = [labelOf(nationalities, traveler.nationality), labelOf(states, traveler.stateOfResidence)]
    .filter(Boolean)
    .join(', ')
  return value || NOT_PROVIDED
}

function contactValue(traveler) {
  const value = [traveler.email, traveler.phone].map(text).filter(Boolean).join(' · ')
  return value || NOT_PROVIDED
}

function entryPhrase(label) {
  if (!label || /entry/i.test(label)) return label
  if (label === 'Single') return 'Single entry'
  if (label === 'Multiple') return 'Multiple entries'
  return label
}

function passportLine(order, traveler, selection) {
  const service = passportServices.find((item) => item.id === selection.serviceId)
  const row = serviceRows(order, traveler).passport.find((item) => item.serviceId === selection.serviceId)
  const parts = [labelOf(processingSpeeds, row?.processingSpeed)]
  if (row?.passportCard) parts.push('Passport Card added')
  return {
    label: service?.label || 'Passport',
    value: joinParts(parts),
  }
}

function visaLine(order, traveler, selection) {
  const visa = visaServices.find((item) => item.id === selection.serviceId)
  const row = serviceRows(order, traveler).visa.find((item) => item.serviceId === selection.serviceId)
  const type = labelOf(visa?.visaTypes || [], row?.visaType).replace(/ visa$/i, '')
  return {
    label: visa ? `Visa ${visa.label}` : 'Visa',
    value: joinParts([
      type,
      entryPhrase(labelOf(visa?.entries || [], row?.entries)),
      labelOf(visa?.validityPeriods || [], row?.validityPeriod),
      labelOf(processingSpeeds, row?.processingSpeed),
      row?.arrivalCard ? 'Arrival Card added' : '',
    ]),
  }
}

function legalizationLine(order, traveler, selection) {
  const country = visaServices.find((item) => item.id === selection.serviceId)
  const row = serviceRows(order, traveler).legalization.find((item) => item.selectionId === selection.id)
  const count = Number(row?.documents) || 1
  return {
    label: country ? `Legalization ${country.label}` : 'Legalization',
    value: joinParts([
      count === 1 ? '1 document' : `${count} documents`,
      labelOf(processingSpeeds, row?.processingSpeed),
      text(row?.description),
    ]),
  }
}

function translationLine(order, traveler, selection) {
  const language = translation.languages.find((item) => item.id === selection.serviceId)
  const row = serviceRows(order, traveler).translation.find((item) => item.selectionId === selection.id)
  const pages = row?.pages || '1'
  const level = row?.level || 'standard'
  return {
    label: language ? `Translation ${language.label}` : 'Translation',
    value: joinParts([
      pagesLabel(pages),
      labelOf(translation.serviceLevels, level),
      translation.processingTimes[level]?.[pages],
      text(row?.description),
    ]),
  }
}

function medicalExamLine(selection) {
  const country = visaServices.find((item) => item.id === selection.serviceId)
  const service = medicalExam.servicesByCountry[selection.serviceId]
  return {
    label: country ? `${medicalExam.label} ${country.label}` : medicalExam.label,
    value: joinParts([service?.label, service?.time, selection.comments]),
  }
}

function fbiCheckLine() {
  return {
    label: fbiCheck.label,
    value: fbiCheck.service.label,
  }
}

function serviceLine(order, traveler, selection) {
  if (selection.kind === 'legalization') return legalizationLine(order, traveler, selection)
  if (selection.kind === 'translation') return translationLine(order, traveler, selection)
  if (selection.kind === 'medical-exam') return medicalExamLine(selection)
  if (selection.kind === 'fbi-check') return fbiCheckLine()
  if (selection.kind === 'passport') return passportLine(order, traveler, selection)
  if (selection.kind === 'visa') return visaLine(order, traveler, selection)
  const choice = SERVICE_CHOICES.find((item) => item.kind === selection.kind)
  return { label: choice?.label || 'Service', value: NOT_PROVIDED }
}

function addressLine(address = {}) {
  const name = text(address.fullName)
  const company = text(address.company)
  const street = text(address.street)
  const city = text(address.city)
  const state = text(address.state)
  const zip = text(address.zip)
  const place = [city, [state, zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')
  const parts = [name, company, street, place].filter(Boolean)
  if (!parts.length) return NOT_PROVIDED
  return [...parts, 'United States'].join(', ')
}

function methodLabel(list, id) {
  return labelOf(list, id) || NOT_PROVIDED
}

export function getReviewDetails(order) {
  const travelers = order.travelers || []
  const applicants = travelers.map((traveler, index) => ({
    id: traveler.id,
    title: applicantTitle(traveler, index),
    rows: [
      { label: 'Residence', value: residenceValue(traveler) },
      ...(SHOW_APPLICANT_CONTACT && index === 0 ? [{ label: 'Contact', value: contactValue(traveler) }] : []),
    ],
  }))
  const services = travelers.map((traveler, index) => {
    const lines = selectionsInChoiceOrder(selectionsOf(traveler))
      .map((selection) => serviceLine(order, traveler, selection))
    return {
      id: traveler.id,
      title: applicantTitle(traveler, index),
      rows: lines.length ? lines : [{ label: 'Services', value: NOT_PROVIDED }],
    }
  })
  // Present only when Executive Club leaves some applicants uncovered.
  const remainingPackage = getPackageLines(order).find((line) => line.id === 'vip-remaining')
  const packageName = packages.find((item) => item.id === order.vipPackageId)?.name || 'No package'
  const digitalOnly = isDigitalOnly(order)
  const active = activeDelivery(order)
  const digitalMessage = `Delivered digitally: ${digitalDeliveryText(order)} Free`
  const mixedMessage = mixedDeliveryText(order)
  const delivery = digitalOnly && !active.printedCopies
    ? {
        skipped: true,
        message: digitalMessage,
        rows: [],
      }
    : {
        skipped: false,
        message: '',
        // Same questions and location titles as the Delivery step, each answer under its title.
        // A TVP office or authorized location adds its location row; FedEx and own shipping do not.
        rows: [
          ...(digitalOnly
            ? [{ label: 'Digital delivery', value: digitalMessage }]
            : [{
                label: shippingMethods.questions.inbound,
                value: methodLabel(shippingMethods.inbound, active.inboundShippingId),
              }]),
          ...(dropOffLocations(active)
            ? [{ label: 'Drop-off location', value: locationLabel(active.dropOffLocationId) || NOT_PROVIDED }]
            : []),
          {
            label: shippingMethods.questions.return,
            value: methodLabel(returnShippingOptions(), active.returnShippingId),
          },
          ...(pickupLocations(active)
            ? [{ label: 'Pickup location', value: locationLabel(active.pickupLocationId) || NOT_PROVIDED }]
            : []),
          ...(SHOW_DELIVERY_ADDRESS
            ? [{ label: 'Address', value: addressLine(active.address) }]
            : []),
          ...(mixedMessage ? [{ label: 'Digital delivery', value: mixedMessage }] : []),
        ],
      }

  return {
    trip: [
      { label: 'Documents back by', value: text(order.trip?.passportBackDate) || NOT_PROVIDED },
      { label: 'Corporate account', value: order.corporate?.hasAccount ? 'Yes' : 'No' },
    ],
    applicants,
    services,
    vip: [
      { label: 'Package', value: packageName },
      ...(remainingPackage ? [{ label: 'Other applicants', value: remainingPackage.label }] : []),
    ],
    delivery,
  }
}
