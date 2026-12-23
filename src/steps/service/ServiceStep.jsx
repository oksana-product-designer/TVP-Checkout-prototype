import { useEffect, useState } from 'react'
import visaServices from '../../mocks/visa-services.json'
import { blankLegalization, blankTranslation, emptyServices, nextSelectionId, selectionsOf } from '../../state/initialOrder.js'
import { useOrder } from '../../state/useOrder.js'
import { DEFAULT_PASSPORT_PAGES, travelerServiceErrorCount } from '../../state/validation.js'
import { chosenKindCount, MAX_SERVICES, moreServicesShown } from './serviceChoices.js'
import { TravelerServiceCard } from './TravelerServiceCard.jsx'

function blankPassport(serviceId) {
  return { serviceId, pages: DEFAULT_PASSPORT_PAGES, processingSpeed: '', passportCard: false }
}

function blankVisa(serviceId) {
  return { serviceId, visaType: '', processingSpeed: '', entries: '', validityPeriod: '', arrivalCard: false }
}

const visaById = Object.fromEntries(visaServices.map((service) => [service.id, service]))

function keepIfOffered(options, id) {
  return (options || []).some((option) => option.id === id) ? id : ''
}

// When a box switches to another passport service or country, its details move with it.
// Visa choices the new country does not offer are cleared.
function carryRow(kind, row, serviceId) {
  if (kind !== 'visa') return { ...row, serviceId }
  const visa = visaById[serviceId]
  return {
    ...row,
    serviceId,
    visaType: keepIfOffered(visa?.visaTypes, row.visaType),
    entries: keepIfOffered(visa?.entries, row.entries),
    validityPeriod: keepIfOffered(visa?.validityPeriods, row.validityPeriod),
  }
}

function applySelections(current, travelerId, selections, serviceKind) {
  const traveler = current.travelers.find((item) => item.id === travelerId)
  if (!traveler) return current

  const passportServiceIds = selections
    .filter((item) => item.kind === 'passport' && item.serviceId)
    .map((item) => item.serviceId)
  const visaServiceIds = selections
    .filter((item) => item.kind === 'visa' && item.serviceId)
    .map((item) => item.serviceId)
  const existing = current.servicesByTraveler[travelerId] || emptyServices()
  const passportStored = Array.isArray(existing.passport) ? existing.passport : []
  const visaStored = Array.isArray(existing.visa) ? existing.visa : []
  const legalizationStored = Array.isArray(existing.legalization) ? existing.legalization : []
  const translationStored = Array.isArray(existing.translation) ? existing.translation : []

  return {
    ...current,
    travelers: current.travelers.map((item) => (
      item.id === travelerId
        ? {
            ...item,
            serviceSelections: selections,
            // Removing the last extra service does not hide the others.
            showMoreServices: moreServicesShown(item, selectionsOf(item)) || item.showMoreServices,
            serviceKind,
            passportServiceIds,
            visaServiceIds,
          }
        : item
    )),
    servicesByTraveler: {
      ...current.servicesByTraveler,
      [travelerId]: {
        passport: passportServiceIds.map((serviceId) => {
          const stored = passportStored.find((row) => row.serviceId === serviceId)
          if (!stored) return blankPassport(serviceId)
          return stored.pages ? stored : { ...stored, pages: DEFAULT_PASSPORT_PAGES }
        }),
        visa: visaServiceIds.map((serviceId) => (
          visaStored.find((row) => row.serviceId === serviceId) || blankVisa(serviceId)
        )),
        legalization: selections
          .filter((item) => item.kind === 'legalization')
          .map((item) => (
            legalizationStored.find((row) => row.selectionId === item.id) || blankLegalization(item.id)
          )),
        translation: selections
          .filter((item) => item.kind === 'translation')
          .map((item) => (
            translationStored.find((row) => row.selectionId === item.id) || blankTranslation(item.id)
          )),
      },
    },
  }
}

export function ServiceStep({ attempted = false, revealToken = 0 }) {
  const { order, setOrder } = useOrder()

  useEffect(() => {
    setOrder((current) => {
      let changed = false
      const servicesByTraveler = { ...current.servicesByTraveler }
      Object.entries(servicesByTraveler).forEach(([travelerId, services]) => {
        const passport = services?.passport
        if (!Array.isArray(passport) || passport.every((row) => row.pages)) return
        changed = true
        servicesByTraveler[travelerId] = {
          ...services,
          passport: passport.map((row) => (
            row.pages ? row : { ...row, pages: DEFAULT_PASSPORT_PAGES }
          )),
        }
      })
      return changed ? { ...current, servicesByTraveler } : current
    })
  }, [setOrder])
  const [openId, setOpenId] = useState(() => order.travelers[0]?.id ?? null)
  const [seenReveal, setSeenReveal] = useState(revealToken)
  const multiple = order.travelers.length > 1

  if (revealToken !== seenReveal) {
    setSeenReveal(revealToken)
    const openTraveler = order.travelers.find((traveler) => traveler.id === openId)
    const openErrors = openTraveler ? travelerServiceErrorCount(order, openTraveler) : 0
    if (openErrors === 0) {
      const firstInvalid = order.travelers.find(
        (traveler) => travelerServiceErrorCount(order, traveler) > 0,
      )
      if (firstInvalid) setOpenId(firstInvalid.id)
    }
  }

  function toggleService(travelerId, choice) {
    setOrder((current) => {
      const traveler = current.travelers.find((item) => item.id === travelerId)
      if (!traveler) return current
      const selections = selectionsOf(traveler)
      if (selections.some((item) => item.kind === choice.kind)) {
        // Unselecting a chip removes every service of that kind.
        return applySelections(
          current,
          travelerId,
          selections.filter((item) => item.kind !== choice.kind),
          traveler.serviceKind || 'passport',
        )
      }
      if (chosenKindCount(selections) >= MAX_SERVICES) return current
      return applySelections(
        current,
        travelerId,
        [...selections, {
          id: nextSelectionId(selections),
          kind: choice.kind,
          serviceId: '',
        }],
        traveler.serviceKind || 'passport',
      )
    })
  }

  function setMoreServices(travelerId, shown) {
    setOrder((current) => ({
      ...current,
      travelers: current.travelers.map((item) => (
        item.id === travelerId ? { ...item, showMoreServices: shown } : item
      )),
    }))
  }

  function addSelection(travelerId, kind) {
    setOrder((current) => {
      const traveler = current.travelers.find((item) => item.id === travelerId)
      if (!traveler) return current
      const selections = selectionsOf(traveler)
      return applySelections(
        current,
        travelerId,
        [...selections, { id: nextSelectionId(selections), kind, serviceId: '' }],
        traveler.serviceKind || 'passport',
      )
    })
  }

  function removeSelection(travelerId, selectionId) {
    setOrder((current) => {
      const traveler = current.travelers.find((item) => item.id === travelerId)
      if (!traveler) return current
      return applySelections(
        current,
        travelerId,
        selectionsOf(traveler).filter((item) => item.id !== selectionId),
        traveler.serviceKind || 'passport',
      )
    })
  }

  function chooseService(travelerId, selectionId, serviceId) {
    setOrder((current) => {
      const traveler = current.travelers.find((item) => item.id === travelerId)
      if (!traveler) return current
      const before = selectionsOf(traveler)
      const previous = before.find((item) => item.id === selectionId)
      const selections = before.map((item) => (
        item.id === selectionId ? { ...item, serviceId } : item
      ))
      let next = current
      const kind = previous?.kind
      if ((kind === 'passport' || kind === 'visa') && previous.serviceId && previous.serviceId !== serviceId) {
        const existing = current.servicesByTraveler[travelerId] || emptyServices()
        const list = Array.isArray(existing[kind]) ? existing[kind] : []
        next = {
          ...current,
          servicesByTraveler: {
            ...current.servicesByTraveler,
            [travelerId]: {
              ...existing,
              [kind]: list.map((row) => (
                row.serviceId === previous.serviceId ? carryRow(kind, row, serviceId) : row
              )),
            },
          },
        }
      }
      return applySelections(next, travelerId, selections, traveler.serviceKind || 'passport')
    })
  }

  // Medical exam keeps its comments on the selection.
  function patchSelection(travelerId, selectionId, patch) {
    patchTraveler(travelerId, (traveler) => ({
      serviceSelections: selectionsOf(traveler).map((item) => (
        item.id === selectionId ? { ...item, ...patch } : item
      )),
    }))
  }

  function patchTraveler(travelerId, getPatch) {
    setOrder((current) => ({
      ...current,
      travelers: current.travelers.map((item) => (
        item.id === travelerId ? { ...item, ...getPatch(item) } : item
      )),
    }))
  }

  function patchService(travelerId, kind, serviceId, patch) {
    setOrder((current) => {
      const traveler = current.travelers.find((item) => item.id === travelerId)
      if (!traveler) return current
      const existing = current.servicesByTraveler[travelerId] || emptyServices()
      const list = Array.isArray(existing[kind]) ? existing[kind] : []
      const nextRows = list.map((row) => (
        row.serviceId === serviceId ? { ...row, ...patch } : row
      ))

      return {
        ...current,
        servicesByTraveler: {
          ...current.servicesByTraveler,
          [travelerId]: {
            ...existing,
            [kind]: nextRows,
          },
        },
      }
    })
  }

  // Legalization and Translation rows are keyed by their selection, not by a service id.
  function patchSelectionRow(kind, blank, travelerId, selectionId, patch) {
    setOrder((current) => {
      const existing = current.servicesByTraveler[travelerId] || emptyServices()
      const list = Array.isArray(existing[kind]) ? existing[kind] : []
      const found = list.some((row) => row.selectionId === selectionId)
      const nextRows = found
        ? list.map((row) => (row.selectionId === selectionId ? { ...row, ...patch } : row))
        : [...list, { ...blank(selectionId), ...patch }]
      return {
        ...current,
        servicesByTraveler: {
          ...current.servicesByTraveler,
          [travelerId]: { ...existing, [kind]: nextRows },
        },
      }
    })
  }

  return (
    <>
      {order.travelers.map((traveler, index) => (
        <TravelerServiceCard
          key={traveler.id}
          order={order}
          traveler={traveler}
          index={index}
          multiple={multiple}
          open={!multiple || openId === traveler.id}
          showErrors={attempted}
          onToggle={() => {
            setOpenId((current) => (current === traveler.id ? null : traveler.id))
          }}
          onToggleService={toggleService}
          onShowMoreServices={setMoreServices}
          onAddSelection={addSelection}
          onRemoveSelection={removeSelection}
          onChoose={chooseService}
          onPassportChange={(travelerId, serviceId, patch) => {
            patchService(travelerId, 'passport', serviceId, patch)
          }}
          onVisaChange={(travelerId, serviceId, patch) => {
            patchService(travelerId, 'visa', serviceId, patch)
          }}
          onLegalizationChange={(travelerId, selectionId, patch) => {
            patchSelectionRow('legalization', blankLegalization, travelerId, selectionId, patch)
          }}
          onTranslationChange={(travelerId, selectionId, patch) => {
            patchSelectionRow('translation', blankTranslation, travelerId, selectionId, patch)
          }}
          onSelectionChange={patchSelection}
        />
      ))}
    </>
  )
}
