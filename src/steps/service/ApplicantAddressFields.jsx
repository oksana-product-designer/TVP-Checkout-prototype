import { InputField } from '../../components/atoms/InputField.jsx'
import { FormRow } from '../../components/molecules/FormRow.jsx'
import cities from '../../mocks/cities.json'
import states from '../../mocks/states.json'
import { applicantAddressErrors, applicantAddressOf, formatZip } from '../../state/validation.js'

// The Applicant's address. Not used now: no service asks for it.
export function ApplicantAddressFields({ traveler, showErrors = false, onChange }) {
  const address = applicantAddressOf(traveler)
  const errors = showErrors ? applicantAddressErrors(traveler) : {}

  return (
    <>
      <InputField
        label="Street address"
        required
        value={address.street}
        errorMessage={errors.street || ''}
        onChange={(event) => onChange({ street: event.target.value })}
      />
      <InputField
        label="Street address 2"
        value={address.street2}
        onChange={(event) => onChange({ street2: event.target.value })}
      />
      <FormRow>
        <InputField
          label="City"
          required
          value={address.city}
          options={cities}
          errorMessage={errors.city || ''}
          onChange={(event) => onChange({ city: event.target.value })}
          onSelectOption={(option) => {
            const patch = { city: option.city }
            if (states.some((item) => item.id === option.state)) patch.state = option.state
            onChange(patch)
          }}
        />
        <InputField
          type="Select"
          label="State"
          required
          value={address.state}
          options={states}
          placeholder="Select"
          errorMessage={errors.state || ''}
          onChange={(event) => onChange({ state: event.target.value })}
        />
      </FormRow>
      <FormRow>
        <InputField label="Country" required value="United States" disabled />
        <InputField
          label="Zip code"
          required
          value={address.zip}
          errorMessage={errors.zip || ''}
          onChange={(event) => onChange({ zip: formatZip(event.target.value) })}
        />
      </FormRow>
    </>
  )
}
