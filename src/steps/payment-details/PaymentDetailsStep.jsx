import { InputField } from '../../components/atoms/InputField.jsx'
import { FormRow } from '../../components/molecules/FormRow.jsx'
import { Card } from '../../components/organisms/Card.jsx'
import { FormSection } from '../../components/organisms/FormSection.jsx'
import paymentForm from '../../mocks/payment-form.json'
import { formatAmountInput, paymentDetailsErrors } from '../../state/paymentFlow.js'
import { useOrder } from '../../state/useOrder.js'
import { validateField } from '../../state/validation.js'
import { ConsentsCard } from '../travelers/ConsentsCard.jsx'
import { ContactInfoCard } from '../travelers/ContactInfoCard.jsx'

const { labels } = paymentForm

// Step 1 of the payment flow: who is paying, how to reach them, and what the payment is for.
export function PaymentDetailsStep({ attempted = false }) {
  const { order, setOrder } = useOrder()
  const applicant = order.travelers[0]
  const details = order.paymentDetails
  const detailErrors = attempted ? paymentDetailsErrors(order) : {}
  const nameError = (field) => (attempted ? validateField(field, applicant[field]) || '' : '')

  function patchApplicant(field, value) {
    setOrder((current) => ({
      ...current,
      travelers: current.travelers.map((traveler, index) => (
        index === 0 ? { ...traveler, [field]: value } : traveler
      )),
    }))
  }

  function patchDetails(field, value) {
    setOrder((current) => ({
      ...current,
      paymentDetails: { ...current.paymentDetails, [field]: value },
    }))
  }

  return (
    <>
      <Card>
        <FormSection title="Applicant's details">
          <FormRow>
            <InputField
              label="First name"
              required
              autoComplete="given-name"
              value={applicant.firstName}
              errorMessage={nameError('firstName')}
              onChange={(event) => patchApplicant('firstName', event.target.value)}
            />
            <InputField
              label="Last name"
              required
              autoComplete="family-name"
              value={applicant.lastName}
              errorMessage={nameError('lastName')}
              onChange={(event) => patchApplicant('lastName', event.target.value)}
            />
          </FormRow>
        </FormSection>
      </Card>
      <ContactInfoCard
        traveler={applicant}
        showErrors={attempted}
        showCompany
        companyLabel={labels.company}
        onChange={patchApplicant}
      />
      <Card>
        <FormSection title={paymentForm.sectionTitle}>
          <InputField
            type="Select"
            label={labels.service}
            required
            placeholder="Select"
            value={details.serviceId}
            options={paymentForm.services}
            errorMessage={detailErrors.serviceId || ''}
            onChange={(event) => patchDetails('serviceId', event.target.value)}
          />
          <InputField
            type="Textarea"
            label={labels.description}
            value={details.description}
            helperText={labels.descriptionHelper}
            showHelperText
            onChange={(event) => patchDetails('description', event.target.value)}
          />
          <FormRow>
            <InputField
              label={labels.orderId}
              value={details.orderId}
              onChange={(event) => patchDetails('orderId', event.target.value)}
            />
            <InputField
              label={labels.amount}
              required
              placeholder="$0.00"
              value={details.amount ? `$${details.amount}` : ''}
              errorMessage={detailErrors.amount || ''}
              onChange={(event) => patchDetails('amount', formatAmountInput(event.target.value))}
            />
          </FormRow>
        </FormSection>
      </Card>
      <ConsentsCard
        consentValues={order.consents}
        showErrors={attempted}
        onConsentChange={(field, value) => setOrder((current) => ({
          ...current,
          consents: { ...current.consents, [field]: value },
        }))}
      />
    </>
  )
}
