export const SERVICE_CHOICES = [
  { id: 'passport', kind: 'passport', label: 'Passport' },
  { id: 'visa', kind: 'visa', label: 'Visa' },
  { id: 'legalization', kind: 'legalization', label: 'Legalization' },
  { id: 'translation', kind: 'translation', label: 'Translation' },
]

export const MAX_SERVICES = SERVICE_CHOICES.length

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
