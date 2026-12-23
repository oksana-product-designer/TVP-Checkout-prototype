import { InputField } from '../../components/atoms/InputField.jsx'
import { FormRow } from '../../components/molecules/FormRow.jsx'
import medicalExam from '../../mocks/medical-exam.json'
import { medicalExamCountryError } from '../../state/validation.js'

export function MedicalExamServiceSection({
  selection,
  countries,
  showErrors = false,
  onChooseCountry,
  onChange,
}) {
  // One service per country, so it is shown but cannot be changed.
  const service = medicalExam.servicesByCountry[selection.serviceId]
  // A country without an online price says so right away, before Next is clicked.
  const countryError = showErrors || selection.serviceId ? medicalExamCountryError(selection) : null

  return (
    <>
      <FormRow>
        <InputField
          type="Select"
          label="Medical exam for country"
          required
          value={selection.serviceId}
          options={countries}
          placeholder="Select"
          errorMessage={countryError || ''}
          onChange={(event) => onChooseCountry(event.target.value)}
        />
        <InputField
          type="Select"
          label="Service"
          disabled
          value={service?.id || ''}
          options={service
            ? [{ id: service.id, label: `${service.label} - ${service.time} ($${service.price.toLocaleString('en-US')})` }]
            : []}
        />
      </FormRow>
      <InputField
        label="Comments"
        value={selection.comments || ''}
        onChange={(event) => onChange({ comments: event.target.value })}
      />
    </>
  )
}
