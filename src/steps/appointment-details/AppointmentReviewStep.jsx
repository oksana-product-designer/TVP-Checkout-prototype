import { Card } from '../../components/organisms/Card.jsx'
import { FormSection } from '../../components/organisms/FormSection.jsx'
import appointmentForm from '../../mocks/appointment-form.json'
import { getAppointmentReviewDetails } from '../../state/appointmentFlow.js'
import { useOrder } from '../../state/useOrder.js'
import { EditLink, ReviewRows } from '../review/ReviewStep.jsx'
import '../review/ReviewStep.css'

export function AppointmentReviewStep({ onEdit }) {
  const { order } = useOrder()
  const details = getAppointmentReviewDetails(order)

  return (
    <>
      <Card>
        <FormSection
          title="Your details"
          action={<EditLink name="Edit your details" onClick={() => onEdit(1)} />}
        >
          <ReviewRows rows={details.applicant} />
        </FormSection>
      </Card>
      <Card>
        <FormSection
          title={appointmentForm.sectionTitle}
          action={<EditLink name="Edit appointment details" onClick={() => onEdit(1)} />}
        >
          <ReviewRows rows={details.appointment} />
        </FormSection>
      </Card>
    </>
  )
}
