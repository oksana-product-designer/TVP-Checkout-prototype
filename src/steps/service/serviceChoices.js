import fbiCheck from '../../mocks/fbi-check.json'
import medicalExam from '../../mocks/medical-exam.json'

// `extra` services sit behind the "More services" chip.
// `digital` services are emailed as a PDF; the others need documents shipped (see the Delivery step).
export const SERVICE_CHOICES = [
  { id: 'passport', kind: 'passport', label: 'Passport' },
  { id: 'visa', kind: 'visa', label: 'Visa', digital: true },
  { id: 'legalization', kind: 'legalization', label: 'Legalization' },
  { id: 'translation', kind: 'translation', label: 'Translation', extra: true },
  { id: 'medical-exam', kind: 'medical-exam', label: medicalExam.label, description: medicalExam.description, extra: true, digital: true },
  { id: 'fbi-check', kind: 'fbi-check', label: fbiCheck.label, description: fbiCheck.description, extra: true, digital: true },
]

export const MAX_SERVICES = SERVICE_CHOICES.length

export function hasExtraService(selections) {
  return SERVICE_CHOICES.some((choice) => choice.extra && isChoiceSelected(selections, choice))
}

// Open once the user opens it, or when an extra service is already in the order.
export function moreServicesShown(traveler, selections) {
  return traveler.showMoreServices ?? hasExtraService(selections)
}

export function isChoiceSelected(selections, choice) {
  return selections.some((item) => item.kind === choice.kind)
}

// Passport can be chosen more than once, so this keeps every selection, grouped by chip order.
export function selectionsInChoiceOrder(selections) {
  return SERVICE_CHOICES.flatMap((choice) => selections.filter((item) => item.kind === choice.kind))
}

export function chosenKindCount(selections) {
  return new Set(selections.map((item) => item.kind)).size
}
