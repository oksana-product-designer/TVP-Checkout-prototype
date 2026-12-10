import { Button } from '../../components/atoms/Button.jsx'
import { InputField } from '../../components/atoms/InputField.jsx'
import { FormRow } from '../../components/molecules/FormRow.jsx'
import { FormSection } from '../../components/organisms/FormSection.jsx'
import nationalities from '../../mocks/nationalities.json'
import states from '../../mocks/states.json'
import { validateField } from '../../state/validation.js'
import './TravelerDetailsSection.css'

function fieldError(showErrors, traveler, field) {
  if (!showErrors) return ''
  return validateField(field, traveler[field]) || ''
}

export function TravelerDetailsSection({
  traveler,
  index,
  count,
  showErrors,
  onChange,
  onAdd,
  onRemove,
}) {
  const action =
    count > 1 ? (
      <Button type="Link danger" label="Remove" showLeadingIcon leadingIcon="x" onClick={onRemove} />
    ) : null

  return (
    <FormSection
      title={count === 1 ? "Applicant's details" : `Applicant ${index + 1}`}
      action={action}
      showDivider={index > 0}
    >
      <FormRow>
        <InputField
          label="First name"
          required
          value={traveler.firstName}
          errorMessage={fieldError(showErrors, traveler, 'firstName')}
          onChange={(event) => onChange('firstName', event.target.value)}
        />
        <InputField
          label="Last name"
          required
          value={traveler.lastName}
          errorMessage={fieldError(showErrors, traveler, 'lastName')}
          onChange={(event) => onChange('lastName', event.target.value)}
        />
      </FormRow>
      <FormRow>
        <InputField
          type="Select"
          label="Nationality"
          required
          value={traveler.nationality}
          options={nationalities}
          placeholder="Select"
          errorMessage={fieldError(showErrors, traveler, 'nationality')}
          onChange={(event) => onChange('nationality', event.target.value)}
        />
        <InputField
          type="Select"
          label="State of residence"
          required
          value={traveler.stateOfResidence}
          options={states}
          placeholder="Select"
          errorMessage={fieldError(showErrors, traveler, 'stateOfResidence')}
          onChange={(event) => onChange('stateOfResidence', event.target.value)}
        />
      </FormRow>
      {index === count - 1 ? (
        <Button
          className="traveler-details__add"
          type="Link accent"
          label="Add an applicant"
          showTrailingIcon
          trailingIcon="plus"
          onClick={onAdd}
        />
      ) : null}
    </FormSection>
  )
}
