import { useId, useState } from 'react'
import { Badge } from '../../components/atoms/Badge.jsx'
import { Button } from '../../components/atoms/Button.jsx'
import { ChoiceChip } from '../../components/atoms/ChoiceChip.jsx'
import { Divider } from '../../components/atoms/Divider.jsx'
import { InputField } from '../../components/atoms/InputField.jsx'
import { AccordionHeader } from '../../components/molecules/AccordionHeader.jsx'
import { Card } from '../../components/organisms/Card.jsx'
import { ConfirmationDialog } from '../../components/organisms/ConfirmationDialog.jsx'
import { FormSection } from '../../components/organisms/FormSection.jsx'
import passportServices from '../../mocks/passport-services.json'
import translation from '../../mocks/translation.json'
import visaServices from '../../mocks/visa-services.json'
import { blankLegalization, blankTranslation, selectionsOf } from '../../state/initialOrder.js'
import { serviceRows, travelerServiceErrorCount } from '../../state/validation.js'
import { FbiCheckServiceSection } from './FbiCheckServiceSection.jsx'
import { LegalizationServiceSection } from './LegalizationServiceSection.jsx'
import { MedicalExamServiceSection } from './MedicalExamServiceSection.jsx'
import { TranslationServiceSection } from './TranslationServiceSection.jsx'
import { PassportServiceSection } from './PassportServiceSection.jsx'
import { VisaServiceSection } from './VisaServiceSection.jsx'
import { chosenKindCount, isChoiceSelected, MAX_SERVICES, moreServicesShown, selectionsInChoiceOrder, SERVICE_CHOICES } from './serviceChoices.js'
import './TravelerServiceCard.css'

const passportById = Object.fromEntries(passportServices.map((service) => [service.id, service]))
const visaById = Object.fromEntries(visaServices.map((service) => [service.id, service]))

// Services an Applicant can choose more than once, with the link that adds another box.
const REPEATABLE = {
  passport: { options: passportServices, addLabel: 'Add another passport service' },
  visa: { options: visaServices, addLabel: 'Add another visa' },
}

function errorBadgeLabel(count) {
  return count === 1 ? '1 error' : `${count} errors`
}

function serviceIsFilled(selection) {
  return Boolean(selection.serviceId)
}

function ServiceDetails({
  selection,
  title,
  options,
  rows,
  showErrors,
  addLabel,
  onAdd,
  onChoose,
  onRemove,
  onPassportChange,
  onVisaChange,
  onLegalizationChange,
  onTranslationChange,
  onSelectionChange,
}) {
  const countryError = showErrors && (selection.kind === 'visa' || selection.kind === 'legalization') && !selection.serviceId
    ? 'Select a country'
    : ''
  const passportChoiceError = showErrors && selection.kind === 'passport' && !selection.serviceId
    ? 'Select a passport service'
    : ''
  const row = selection.serviceId
    ? rows[selection.kind]?.find((item) => item.serviceId === selection.serviceId)
    : null
  const passport = selection.kind === 'passport' ? passportById[selection.serviceId] : null
  const visa = selection.kind === 'visa' ? visaById[selection.serviceId] : null
  const choice = SERVICE_CHOICES.find((item) => item.kind === selection.kind)
  const serviceTitle = title || choice?.label

  return (
    <div className="service-block">
      <FormSection
        title={serviceTitle}
        action={(
          <Button
            type="Link danger"
            label="Remove"
            showLeadingIcon
            leadingIcon="x"
            aria-label={`Remove ${serviceTitle}`}
            onClick={onRemove}
          />
        )}
      >
        {choice?.description ? <p className="service-block__description">{choice.description}</p> : null}
        {selection.kind === 'passport' ? (
          <InputField
            type="Select"
            label="Select a passport service"
            required
            value={selection.serviceId}
            options={options || passportServices}
            placeholder="Select"
            errorMessage={passportChoiceError}
            onChange={(event) => onChoose(selection.id, event.target.value)}
          />
        ) : null}
        {selection.kind === 'visa' ? (
          <InputField
            type="Select"
            label="Select a country"
            required
            value={selection.serviceId}
            options={options || visaServices}
            placeholder="Select"
            errorMessage={countryError}
            onChange={(event) => onChoose(selection.id, event.target.value)}
          />
        ) : null}
        {passport && row ? (
          <PassportServiceSection
            className="service-block__fields"
            showHeader={false}
            service={row}
            showErrors={showErrors}
            onChange={(patch) => onPassportChange(selection.serviceId, patch)}
          />
        ) : null}
        {visa && row ? (
          <VisaServiceSection
            className="service-block__fields"
            visa={visa}
            service={row}
            showHeader={false}
            showErrors={showErrors}
            onChange={(patch) => onVisaChange(selection.serviceId, patch)}
          />
        ) : null}
        {selection.kind === 'legalization' ? (
          <>
            <LegalizationServiceSection
              countryField={(
                <InputField
                  type="Select"
                  label="Documents to be used in"
                  required
                  value={selection.serviceId}
                  options={options || visaServices}
                  placeholder="Select"
                  errorMessage={countryError}
                  onChange={(event) => onChoose(selection.id, event.target.value)}
                />
              )}
              selection={selection}
              service={rows.legalization?.find((item) => item.selectionId === selection.id)
                || blankLegalization(selection.id)}
              showErrors={showErrors}
              onChange={(patch) => onLegalizationChange(selection.id, patch)}
            />
          </>
        ) : null}
        {selection.kind === 'translation' ? (
          <TranslationServiceSection
            languageField={(
              <InputField
                type="Select"
                label="Language (English from/to)"
                required
                value={selection.serviceId}
                options={translation.languages}
                placeholder="Select"
                errorMessage={showErrors && !selection.serviceId ? 'Select a language' : ''}
                onChange={(event) => onChoose(selection.id, event.target.value)}
              />
            )}
            selection={selection}
            service={rows.translation?.find((item) => item.selectionId === selection.id)
              || blankTranslation(selection.id)}
            showErrors={showErrors}
            onChange={(patch) => onTranslationChange(selection.id, patch)}
          />
        ) : null}
        {selection.kind === 'medical-exam' ? (
          <MedicalExamServiceSection
            selection={selection}
            countries={visaServices}
            showErrors={showErrors}
            onChooseCountry={(serviceId) => onChoose(selection.id, serviceId)}
            onChange={(patch) => onSelectionChange(selection.id, patch)}
          />
        ) : null}
        {selection.kind === 'fbi-check' ? (
          <FbiCheckServiceSection />
        ) : null}
        {onAdd ? (
          <Button
            className="service-block__add"
            type="Link accent"
            label={addLabel}
            showTrailingIcon
            trailingIcon="plus"
            onClick={onAdd}
          />
        ) : null}
      </FormSection>
    </div>
  )
}

function ServiceEditor({
  traveler,
  showErrors,
  onToggleService,
  onShowMoreServices,
  onAddSelection,
  onRemoveSelection,
  onChoose,
  onPassportChange,
  onVisaChange,
  onLegalizationChange,
  onTranslationChange,
  onSelectionChange,
  rows,
}) {
  const errorId = useId()
  // { kind } when a chip is unselected (removes every service of that kind), { id } for one block's Remove.
  const [pendingRemove, setPendingRemove] = useState(null)
  const selections = selectionsOf(traveler)
  const chosen = selectionsInChoiceOrder(selections)
  const ofKind = (kind) => chosen.filter((selection) => selection.kind === kind)
  const atLimit = chosenKindCount(selections) >= MAX_SERVICES
  const choiceError = showErrors && selections.length === 0 ? 'Select services to get started' : ''

  const showMore = moreServicesShown(traveler, selections)
  // Closing the list keeps the extra services that are already chosen.
  const alwaysShown = (choice) => !choice.extra || isChoiceSelected(selections, choice)
  const choices = SERVICE_CHOICES.filter((choice) => showMore || alwaysShown(choice))
  const canToggle = !SERVICE_CHOICES.every(alwaysShown)

  function blockTitle(selection) {
    const label = SERVICE_CHOICES.find((choice) => choice.kind === selection.kind)?.label || 'Service'
    const same = ofKind(selection.kind)
    if (!REPEATABLE[selection.kind] || same.length < 2) return label
    return `${label} ${same.indexOf(selection) + 1}`
  }

  const pendingSelection = pendingRemove?.id
    ? chosen.find((selection) => selection.id === pendingRemove.id) || null
    : null
  const pendingTitle = pendingSelection
    ? blockTitle(pendingSelection)
    : SERVICE_CHOICES.find((choice) => choice.kind === pendingRemove?.kind)?.label || 'service'

  function removeKind(kind) {
    const choice = SERVICE_CHOICES.find((item) => item.kind === kind)
    if (choice) onToggleService(traveler.id, choice)
    setPendingRemove(null)
  }

  function removeOne(selection) {
    // Removing the only service of a kind is the same as unselecting its chip.
    if (selections.filter((item) => item.kind === selection.kind).length < 2) removeKind(selection.kind)
    else onRemoveSelection(traveler.id, selection.id)
    setPendingRemove(null)
  }

  function requestRemoveKind(kind) {
    if (selections.some((item) => item.kind === kind && serviceIsFilled(item))) {
      setPendingRemove({ kind })
      return
    }
    removeKind(kind)
  }

  function requestRemoveOne(selection) {
    if (serviceIsFilled(selection)) {
      setPendingRemove({ id: selection.id })
      return
    }
    removeOne(selection)
  }

  // Each box offers only the services (or countries) not chosen in the other boxes of its kind.
  function optionsFor(selection) {
    const repeatable = REPEATABLE[selection.kind]
    if (!repeatable) return undefined
    const takenElsewhere = new Set(ofKind(selection.kind)
      .filter((item) => item.id !== selection.id && item.serviceId)
      .map((item) => item.serviceId))
    return repeatable.options.filter((service) => !takenElsewhere.has(service.id))
  }

  function addHandlerFor(selection) {
    const repeatable = REPEATABLE[selection.kind]
    if (!repeatable) return undefined
    const same = ofKind(selection.kind)
    const isLast = same[same.length - 1] === selection
    if (!isLast || same.length >= repeatable.options.length) return undefined
    return () => onAddSelection(traveler.id, selection.kind)
  }

  return (
    <div className="traveler-service-card__sections">
      <FormSection title="Select services to get started">
        <div
          className="service-choices"
          role="group"
          aria-label="Select services to get started"
          aria-describedby={choiceError ? errorId : undefined}
        >
          {choices.map((choice) => {
            const selected = selections.find((item) => item.kind === choice.kind)
            return (
              <ChoiceChip
                key={choice.id}
                label={choice.label}
                selected={Boolean(selected)}
                disabled={!selected && atLimit}
                onClick={() => {
                  if (selected) requestRemoveKind(choice.kind)
                  else onToggleService(traveler.id, choice)
                }}
              />
            )
          })}
          {canToggle ? (
            <ChoiceChip
              variant="Toggle"
              label={showMore ? 'Less services' : 'More services'}
              expanded={showMore}
              onClick={() => onShowMoreServices(traveler.id, !showMore)}
            />
          ) : null}
        </div>
        {choiceError ? (
          <p id={errorId} className="service-choices__error" role="alert">{choiceError}</p>
        ) : null}
      </FormSection>
      {chosen.map((selection) => (
        <ServiceDetails
          key={selection.id}
          selection={selection}
          title={blockTitle(selection)}
          options={optionsFor(selection)}
          rows={rows}
          showErrors={showErrors}
          addLabel={REPEATABLE[selection.kind]?.addLabel}
          onAdd={addHandlerFor(selection)}
          onChoose={(selectionId, serviceId) => onChoose(traveler.id, selectionId, serviceId)}
          onRemove={() => requestRemoveOne(selection)}
          onPassportChange={(serviceId, patch) => onPassportChange(traveler.id, serviceId, patch)}
          onVisaChange={(serviceId, patch) => onVisaChange(traveler.id, serviceId, patch)}
          onLegalizationChange={(selectionId, patch) => onLegalizationChange(traveler.id, selectionId, patch)}
          onTranslationChange={(selectionId, patch) => onTranslationChange(traveler.id, selectionId, patch)}
          onSelectionChange={(selectionId, patch) => onSelectionChange(traveler.id, selectionId, patch)}
        />
      ))}
      <ConfirmationDialog
        open={pendingRemove !== null}
        title={`Remove ${pendingTitle}?`}
        message="The details you entered for this service will be deleted. This cannot be undone."
        confirmLabel="Remove service"
        onCancel={() => setPendingRemove(null)}
        onConfirm={() => {
          if (pendingSelection) removeOne(pendingSelection)
          else if (pendingRemove?.kind) removeKind(pendingRemove.kind)
        }}
      />
    </div>
  )
}

export function TravelerServiceCard({
  order,
  traveler,
  index,
  multiple = false,
  open = true,
  showErrors = false,
  onToggle,
  onToggleService,
  onShowMoreServices,
  onAddSelection,
  onRemoveSelection,
  onChoose,
  onPassportChange,
  onVisaChange,
  onLegalizationChange,
  onTranslationChange,
  onSelectionChange,
}) {
  const panelId = useId()
  const rows = serviceRows(order, traveler)
  const errorCount = travelerServiceErrorCount(order, traveler)
  const first = traveler.firstName.trim()
  const last = traveler.lastName.trim()
  const name = first && last ? `${first} ${last}` : ''
  const title = name ? `Applicant ${index + 1} | ${name}` : `Applicant ${index + 1}`
  let badge = null

  if (errorCount === 0) {
    badge = <Badge type="Success" label="Complete" />
  } else if (showErrors) {
    badge = <Badge type="Error" label={errorBadgeLabel(errorCount)} />
  }

  const editor = (
    <ServiceEditor
      traveler={traveler}
      rows={rows}
      showErrors={showErrors}
      onToggleService={onToggleService}
      onShowMoreServices={onShowMoreServices}
      onAddSelection={onAddSelection}
      onRemoveSelection={onRemoveSelection}
      onChoose={onChoose}
      onPassportChange={onPassportChange}
      onVisaChange={onVisaChange}
      onLegalizationChange={onLegalizationChange}
      onTranslationChange={onTranslationChange}
      onSelectionChange={onSelectionChange}
    />
  )

  if (!multiple) {
    return <Card>{editor}</Card>
  }

  return (
    <Card>
      <div className="traveler-service-card">
        <AccordionHeader
          state={open ? 'Open' : 'Closed'}
          title={title}
          badge={badge}
          controls={panelId}
          onClick={onToggle}
        />
        <div id={panelId} hidden={!open}>
          <div className="traveler-service-card__rule">
            <Divider />
          </div>
          {editor}
        </div>
      </div>
    </Card>
  )
}
