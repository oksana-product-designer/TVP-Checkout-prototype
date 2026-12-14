import { Checkbox } from '../../components/atoms/Checkbox.jsx'
import { TextLink } from '../../components/atoms/TextLink.jsx'
import { Card } from '../../components/organisms/Card.jsx'
import { FormSection } from '../../components/organisms/FormSection.jsx'
import consents from '../../mocks/consents.json'
import './ConsentsCard.css'

// Placeholder links: no pages yet, so assistive tech announces them as unavailable.
function PolicyLinks() {
  return (
    <>
      <TextLink label={consents.links.privacy} aria-disabled="true" />{' '}
      {consents.sms.between}{' '}
      <TextLink label={consents.links.terms} aria-disabled="true" />
    </>
  )
}

// The last section of Step 1: the order's consents. Terms & Conditions is required; SMS is optional.
export function ConsentsCard({ consentValues, showErrors, onConsentChange }) {
  return (
    <Card>
      <FormSection title={consents.sectionTitle} className="consents-card">
        <Checkbox
          variant="Consent"
          showTitle
          title={consents.terms.title}
          titleRequired
          checked={consentValues.terms}
          aria-required="true"
          label={(
            <>
              {consents.terms.before}{' '}
              <TextLink label={consents.links.terms} aria-disabled="true" />{' '}
              {consents.terms.between}{' '}
              <TextLink label={consents.links.privacy} aria-disabled="true" />
              {consents.terms.after}
            </>
          )}
          errorMessage={showErrors && !consentValues.terms ? consents.terms.error : ''}
          onChange={(event) => onConsentChange('terms', event.target.checked)}
        />
        <Checkbox
          variant="Consent"
          showTitle
          title={consents.sms.title}
          checked={consentValues.sms}
          label={(
            <>
              {consents.sms.text} <PolicyLinks />
              {consents.sms.after} <strong>{consents.sms.emphasis}</strong>
            </>
          )}
          onChange={(event) => onConsentChange('sms', event.target.checked)}
        />
      </FormSection>
    </Card>
  )
}
