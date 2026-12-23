import { Checkbox } from '../../components/atoms/Checkbox.jsx'
import { TextLink } from '../../components/atoms/TextLink.jsx'
import { Card } from '../../components/organisms/Card.jsx'
import { FormSection } from '../../components/organisms/FormSection.jsx'
import consents from '../../mocks/consents.json'

// The last section of Payment: Terms & Conditions, required to pay. SMS consent is in Contact info (Step 1).
// Placeholder links: no pages yet, so assistive tech announces them as unavailable.
export function ConsentsCard({ checked, showErrors, onChange }) {
  return (
    <Card>
      <FormSection title={consents.sectionTitle}>
        <Checkbox
          variant="Consent"
          showTitle
          title={consents.terms.title}
          titleRequired
          checked={checked}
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
          errorMessage={showErrors && !checked ? consents.terms.error : ''}
          onChange={(event) => onChange(event.target.checked)}
        />
      </FormSection>
    </Card>
  )
}
