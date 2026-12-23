import { Checkbox } from '../../components/atoms/Checkbox.jsx'
import { InputField } from '../../components/atoms/InputField.jsx'
import { FormRow } from '../../components/molecules/FormRow.jsx'
import { Card } from '../../components/organisms/Card.jsx'
import { FormSection } from '../../components/organisms/FormSection.jsx'
import consents from '../../mocks/consents.json'
import { formatPhone, validateField } from '../../state/validation.js'

// Contact info for the order. Phone and email live on Applicant 1, so Review and the Delivery
// prefill keep reading them from there.
export function ContactInfoCard({ traveler, showErrors, onChange, smsConsent, onSmsConsentChange }) {
  const error = (field) => (showErrors ? validateField(field, traveler[field]) || '' : '')

  return (
    <Card>
      <FormSection title="Contact info">
        <FormRow>
          <InputField
            label="Phone number"
            required
            value={traveler.phone}
            errorMessage={error('phone')}
            onChange={(event) => onChange('phone', formatPhone(event.target.value))}
          />
          <InputField
            label="Email address"
            required
            infoIcon
            infoText="We send your order confirmation, receipt, and status updates to this address. We also use it to reach you if we need anything to complete your order."
            value={traveler.email}
            errorMessage={error('email')}
            onChange={(event) => onChange('email', event.target.value)}
          />
        </FormRow>
        <Checkbox
          variant="Consent"
          showTitle
          title={consents.sms.title}
          checked={smsConsent}
          label={consents.sms.text}
          onChange={(event) => onSmsConsentChange(event.target.checked)}
        />
      </FormSection>
    </Card>
  )
}
