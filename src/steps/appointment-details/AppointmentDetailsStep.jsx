import { useState } from 'react'
import { Checkbox } from '../../components/atoms/Checkbox.jsx'
import { InputField } from '../../components/atoms/InputField.jsx'
import { FormRow } from '../../components/molecules/FormRow.jsx'
import { Card } from '../../components/organisms/Card.jsx'
import { FormSection } from '../../components/organisms/FormSection.jsx'
import appointmentForm from '../../mocks/appointment-form.json'
import { APPOINTMENT_OFFICES, appointmentDetailsErrors } from '../../state/appointmentFlow.js'
import { useOrder } from '../../state/useOrder.js'
import { validateField } from '../../state/validation.js'
import { DateField } from '../service/TripDatesCard.jsx'
import { ConsentsCard } from '../travelers/ConsentsCard.jsx'
import { ContactInfoCard } from '../travelers/ContactInfoCard.jsx'

const { labels } = appointmentForm

// Step 1 of the appointment flow: who is coming, how to reach them, and which office, day and time.
export function AppointmentDetailsStep({ attempted = false }) {
  const { order, setOrder } = useOrder()
  const [calendarOpen, setCalendarOpen] = useState(false)
  const applicant = order.travelers[0]
  const details = order.appointmentDetails
  const errors = attempted ? appointmentDetailsErrors(order) : {}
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
      appointmentDetails: { ...current.appointmentDetails, [field]: value },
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
        <FormSection title={appointmentForm.sectionTitle}>
          <InputField
            type="Select"
            label={labels.office}
            required
            placeholder={labels.officePlaceholder}
            value={details.officeId}
            options={APPOINTMENT_OFFICES}
            helperText={labels.officeHelper}
            showHelperText
            errorMessage={errors.officeId || ''}
            onChange={(event) => patchDetails('officeId', event.target.value)}
          />
          <FormRow>
            <DateField
              id="appointment-date"
              className=""
              label={labels.date}
              required
              value={details.date}
              errorMessage={errors.date || ''}
              open={calendarOpen}
              onOpen={() => setCalendarOpen(true)}
              onClose={() => setCalendarOpen(false)}
              onChange={(value) => patchDetails('date', value)}
            />
            <InputField
              type="Select"
              label={labels.hour}
              required
              placeholder="Select"
              value={details.hour}
              options={appointmentForm.hours}
              errorMessage={errors.hour || ''}
              onChange={(event) => patchDetails('hour', event.target.value)}
            />
          </FormRow>
          <InputField
            type="Textarea"
            label={labels.description}
            required
            value={details.description}
            helperText={labels.descriptionHelper}
            showHelperText
            errorMessage={errors.description || ''}
            onChange={(event) => patchDetails('description', event.target.value)}
          />
          <FormRow>
            <InputField
              label={labels.orderId}
              value={details.orderId}
              onChange={(event) => patchDetails('orderId', event.target.value)}
            />
            <div aria-hidden="true" />
          </FormRow>
          <Checkbox
            variant="Consent"
            showTitle
            title={labels.feeTitle}
            titleRequired
            aria-required="true"
            checked={details.feeAccepted}
            label={labels.feeLabel}
            errorMessage={errors.feeAccepted || ''}
            onChange={(event) => patchDetails('feeAccepted', event.target.checked)}
          />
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
