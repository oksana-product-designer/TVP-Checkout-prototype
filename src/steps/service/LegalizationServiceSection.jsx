import { InputField } from '../../components/atoms/InputField.jsx'
import { FormRow } from '../../components/molecules/FormRow.jsx'
import legalization from '../../mocks/legalization.json'
import { getSpeedOptions } from '../../state/processingSpeeds.js'
import { useOrder } from '../../state/useOrder.js'
import { legalizationFieldError } from '../../state/validation.js'
import './LegalizationServiceSection.css'

export function LegalizationServiceSection({ countryField, selection, service, showErrors = false, onChange }) {
  const { order } = useOrder()
  const speedOptions = getSpeedOptions(order.trip.passportBackDate)
  const documentsError = showErrors ? legalizationFieldError(selection, service, 'documents') : null
  const speedError = showErrors ? legalizationFieldError(selection, service, 'processingSpeed') : null

  return (
    <div className="legalization-service">
      <FormRow>
        {countryField}
        <div className="legalization-service__slot" aria-hidden="true" />
      </FormRow>
      <FormRow>
        <InputField
          type="Select"
          label="Number of documents to be legalized"
          required
          value={service.documents}
          options={legalization.documentCounts}
          errorMessage={documentsError || ''}
          onChange={(event) => onChange({ documents: event.target.value })}
        />
        <InputField
          type="Select"
          label="Processing speed"
          required
          value={service.processingSpeed}
          options={speedOptions}
          errorMessage={speedError || ''}
          onChange={(event) => onChange({ processingSpeed: event.target.value })}
        />
      </FormRow>
      <InputField
        label="Description of documents to be legalized"
        placeholder="Please be specific"
        value={service.description}
        onChange={(event) => onChange({ description: event.target.value })}
      />
    </div>
  )
}
